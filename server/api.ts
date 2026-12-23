import type pg from 'pg'
import { expire, type Problem } from '../src/domain/bookings.ts'
import { customerAct, customerView } from '../src/domain/customer.ts'
import { ownerAct, ownerView } from '../src/domain/owner.ts'
import type { State } from '../src/domain/types.ts'
import type { Auth } from './auth.ts'
import { read, run } from './data.ts'
import { BadInput, readAction, readOwnerAction } from './input.ts'

/** What every reply holds. "problem" means that nothing was saved. Only customers get a code. */
export interface Reply { now: number; state: State; code?: string; problem?: Problem }

const MAX_BODY = 20_000
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

class Refused extends Error {
  status: number
  constructor(status: number, reason: string) {
    super(reason)
    this.status = status
  }
}

/** Reads one action from a POST. A form on another website can only send other content types. */
async function readBody<T>(request: Request, reader: (value: unknown) => T): Promise<T> {
  if (request.method !== 'POST') throw new Refused(405, 'method')
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Refused(415, 'type')
  const body = await request.text()
  if (body.length > MAX_BODY) throw new Refused(413, 'size')
  try { return reader(JSON.parse(body)) } catch (error) {
    if (error instanceof BadInput || error instanceof SyntaxError) throw new Refused(400, 'input')
    throw error
  }
}

const guard = (work: (request: Request) => Promise<Reply>) =>
  async (request: Request): Promise<Response> => {
    try {
      return json(await work(request))
    } catch (error) {
      if (error instanceof Refused) return json({ error: error.message }, error.status)
      // The message only. Database errors can carry a customer's details in other fields.
      console.error('booking api:', error instanceof Error ? error.message : 'unknown error')
      return json({ error: 'server' }, 500)
    }
  }

/** One address for customers: GET reads, POST does one thing from src/domain/customer.ts. */
export const createApi = (pool: pg.Pool, clock = Date.now) =>
  guard(async (request) => {
    const now = clock()
    const view = async (code: string | null) => ({ now, state: customerView(expire(await read(pool), now), code, now) })
    // The private code travels in a header, so it stays out of address logs.
    if (request.method === 'GET') return view(request.headers.get('x-visit'))

    const input = await readBody(request, readAction)
    const result = await run(pool, (state, t) => customerAct(state, input, t), now)
    if (result.ok) return { ...(await view(result.job.code)), code: result.job.code }
    return { ...(await view('code' in input ? input.code : null)), problem: result.problem }
  })

/** One address for the owner: GET reads everything, POST does one thing from src/domain/owner.ts. */
export const createOwnerApi = (pool: pg.Pool, auth: Pick<Auth, 'signedIn' | 'site'>, clock = Date.now) =>
  guard(async (request) => {
    // First, before anything is read. Every request asks the database, so signing out works at once.
    if (!(await auth.signedIn(request.headers))) throw new Refused(401, 'sign-in')
    const now = clock()
    if (request.method === 'GET') return { now, state: ownerView(await read(pool), now) }

    if (request.headers.get('origin') !== auth.site) throw new Refused(403, 'origin')
    const action = await readBody(request, readOwnerAction)
    const result = await run(pool, (state, t) => ownerAct(state, action, t), now)
    return { now, state: ownerView(result.ok ? result.state : await read(pool), now), ...(!result.ok && { problem: result.problem }) }
  })
