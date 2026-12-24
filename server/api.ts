import type pg from 'pg'
import { expire, type Problem } from '../src/domain/bookings.ts'
import { customerAct, customerView, visitOf } from '../src/domain/customer.ts'
import { ownerAct, ownerView } from '../src/domain/owner.ts'
import { eraseOld } from '../src/domain/privacy.ts'
import type { State } from '../src/domain/types.ts'
import type { Alerts } from './alerts.ts'
import type { Auth } from './auth.ts'
import { read, run, update } from './data.ts'
import { BadInput, key, readAction, readOwnerAction } from './input.ts'
import { Flood, forget, type Limits } from './limits.ts'

/** What every reply holds. "problem" means that nothing was saved. Only customers get a code, and only the owner hears that emails fail. */
export interface Reply { now: number; state: State; code?: string; problem?: Problem; mailFailing?: boolean }

const MAX_BODY = 20_000
/** Phones send about half a megabyte. Vercel stops at 4.5. */
const MAX_PHOTO = 3_000_000
/** All photos together. Beyond this, new ones are refused, so photos never fill the database and stop bookings. */
const MAX_PHOTOS_SIZE = 250_000_000
export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

export class Refused extends Error {
  status: number
  constructor(status: number, reason: string) {
    super(reason)
    this.status = status
  }
}

/** Reads one action from a POST. A form on another website can only send other content types. */
export async function readBody<T>(request: Request, reader: (value: unknown) => T): Promise<T> {
  if (request.method !== 'POST') throw new Refused(405, 'method')
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Refused(415, 'type')
  const body = await request.text()
  if (body.length > MAX_BODY) throw new Refused(413, 'size')
  try { return reader(JSON.parse(body)) } catch (error) {
    if (error instanceof BadInput || error instanceof SyntaxError) throw new Refused(400, 'input')
    throw error
  }
}

export const guard = (work: (request: Request) => Promise<Reply | Response>) =>
  async (request: Request): Promise<Response> => {
    try {
      const answer = await work(request)
      return answer instanceof Response ? answer : json(answer)
    } catch (error) {
      if (error instanceof Refused) return json({ error: error.message }, error.status)
      // The message only. Database errors can carry a customer's details in other fields.
      console.error('booking api:', error instanceof Error ? error.message : 'unknown error')
      return json({ error: 'server' }, 500)
    }
  }

/** Reads everything. The first visit after a customer's time is up also erases their details, so no timer is needed. */
export async function readFresh(pool: pg.Pool, now: number): Promise<State> {
  const state = await read(pool)
  return eraseOld(state, now) === state ? state : update(pool, eraseOld, now)
}

const customerReply = async (pool: pg.Pool, code: string | null, now: number): Promise<Reply> => ({ now, state: customerView(expire(await readFresh(pool, now), now), code, now) })

/** One address for customers: GET reads, POST does one thing from src/domain/customer.ts. */
export const createApi = (pool: pg.Pool, alerts: Alerts, clock = Date.now, limits: Limits | null = null) =>
  guard(async (request) => {
    const now = clock()
    // The private code travels in a header, so it stays out of address logs.
    if (request.method === 'GET') return customerReply(pool, request.headers.get('x-visit'), now)

    const input = await readBody(request, readAction)
    const result = await run(pool, (state, t) => customerAct(state, input, t), now, async (db, before, r) => {
      if (limits && !before.jobs.some((j) => j.id === r.job.id)) await limits.count(db, request.headers, now)
      await alerts.note(db, before, r.state, r.job, now)
    }).catch((error) => {
      if (!(error instanceof Flood)) throw error
      console.error('booking api: too many requests from', error.message)
      return { ok: false as const, problem: 'refused' as const }
    })
    // Also sends an older alert that could not leave before.
    alerts.later(now)
    if (result.ok) return { ...(await customerReply(pool, result.job.code, now)), code: result.job.code }
    return { ...(await customerReply(pool, 'code' in input ? input.code : null, now)), problem: result.problem }
  })

/** One address for the owner: GET reads everything, POST does one thing from src/domain/owner.ts. */
export const createOwnerApi = (pool: pg.Pool, auth: Pick<Auth, 'signedIn' | 'site'>, alerts: Alerts, clock = Date.now) =>
  guard(async (request) => {
    // First, before anything is read. Every request asks the database, so signing out works at once.
    if (!(await auth.signedIn(request.headers))) throw new Refused(401, 'sign-in')
    const now = clock()
    if (request.method === 'GET') {
      // The page says when someone is looking at Today. Before the read, so a request that comes in between stays unseen.
      if (request.headers.get('x-seen') && (await alerts.seen(now))) alerts.later(now)
      await forget(pool, now)
      return { now, state: ownerView(await readFresh(pool, now), now), mailFailing: await alerts.failing(now) }
    }

    if (request.headers.get('origin') !== auth.site) throw new Refused(403, 'origin')
    const action = await readBody(request, readOwnerAction)
    const result = await run(pool, (state, t) => ownerAct(state, action, t), now)
    if (result.ok) {
      const seen = 'id' in action && (await alerts.seen(now, action.id))
      if ((await alerts.answered(result.state, now)) || seen) alerts.later(now)
    }
    return { now, state: ownerView(result.ok ? result.state : await read(pool), now), mailFailing: await alerts.failing(now), ...(!result.ok && { problem: result.problem }) }
  })

/** One address for photos. A customer reaches the photos of one visit with its private code. The owner reaches all of them. */
export const createPhotoApi = (pool: pg.Pool, auth: Pick<Auth, 'signedIn'>, clock = Date.now) =>
  guard(async (request) => {
    const code = request.headers.get('x-visit')
    const readKey = (value: string | null) => {
      try { return key(value) } catch { throw new Refused(400, 'input') }
    }
    const photo = readKey(new URL(request.url).searchParams.get('id'))

    if (request.method === 'GET') {
      if (!code && !(await auth.signedIn(request.headers))) throw new Refused(401, 'sign-in')
      const { rows } = await pool.query(`select p.data from photos p join jobs j on j.id = p.job where p.id = $1 and ($2::text is null or (j.code = $2 and j.status <> 'blocked'))`, [photo, code])
      if (!rows[0]) throw new Refused(404, 'photo')
      return new Response(new Uint8Array(rows[0].data), { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'", 'cache-control': 'private, no-store' } })
    }

    if (request.method !== 'POST') throw new Refused(405, 'method')
    // A form on another website cannot send this type, nor the code's header.
    if (request.headers.get('content-type') !== 'image/jpeg') throw new Refused(415, 'type')
    const visit = readKey(code)
    if (Number(request.headers.get('content-length')) > MAX_PHOTO) throw new Refused(413, 'size')
    const data = Buffer.from(await request.arrayBuffer())
    if (data.length > MAX_PHOTO) throw new Refused(413, 'size')
    if (data.length < 4 || data.readUIntBE(0, 3) !== 0xffd8ff) throw new Refused(400, 'input')
    const now = clock()
    const { rows } = await pool.query('select coalesce(sum(size), 0)::float8 as total from photos')
    const full = rows[0].total + data.length > MAX_PHOTOS_SIZE
    if (full) console.error('photos: the space for photos is full')
    const result = full
      ? { ok: false as const, problem: 'photo' as const }
      : await run(pool, (state, t) => customerAct(state, { action: 'addPhoto', code: visit, photo }, t), now, async (db, before, { job }) => {
          // Sent again after a lost answer: it is already there.
          if (visitOf(before, visit)?.photos.includes(photo)) return
          await db.query('insert into photos (id, job, size, data, created_at) values ($1, $2, $3, $4, $5)', [photo, job.id, data.length, data, new Date(now)])
        })
    return { ...(await customerReply(pool, visit, now)), ...(result.ok ? { code: visit } : { problem: result.problem }) }
  })
