import pg from 'pg'
import { afterAll, beforeEach, expect, inject, it, vi } from 'vitest'
import { blankJob, newCode } from '../src/domain/bookings.ts'
import { defaultSettings } from '../src/domain/seed.ts'
import { at } from '../src/domain/time.ts'
import type { Job } from '../src/domain/types.ts'
import { createAlerts } from './alerts.ts'
import { createApi, createPhotoApi, type Reply } from './api.ts'
import { read, update } from './data.ts'

const now = at('2027-02-02', 9 * 60)
const pool = new pg.Pool({ connectionString: inject('url'), max: 12 })
afterAll(() => pool.end())
const OWNER = 'owner-session'
const api = createPhotoApi(pool, { signedIn: async (h) => h.get('cookie') === OWNER }, () => now)
const booking = createApi(pool, createAlerts({ pool, site: 'http://test', owners: [], mailer: null, defer: () => {} }), () => now)

const [ANA, LUIS, BLOCK, OLD] = [newCode(), newCode(), newCode(), newCode()]
const job = (id: string, code: string, fields: Partial<Job> = {}) => blankJob(now, { id, code, name: id, phone: '+17875550177', status: 'call', ...fields })
beforeEach(async () => {
  await pool.query('truncate jobs, openings, draft_weeks, closed_days, price_changes, services, towns cascade')
  await update(pool, (s) => ({ ...s, settings: defaultSettings(), published: [], drafts: {}, jobs: [job('ana', ANA), job('luis', LUIS), job('block', BLOCK, { status: 'blocked' }), job('old', OLD, { status: 'canceled' })] }), now)
})

const picture = (mark = 1, size = 2000) => { const b = Buffer.alloc(size, mark); b.set([0xff, 0xd8, 0xff, 0xe0]); return b }
const send = (code: string, id = newCode(24), body: Buffer = picture(), headers = {}) =>
  api(new Request(`http://test/api/photo?id=${id}`, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'x-visit': code, ...headers }, body: new Uint8Array(body) }))
const add = async (code: string, id?: string, body?: Buffer) => (await (await send(code, id, body)).json()) as Reply
const open = (id: string, headers = {}) => api(new Request(`http://test/api/photo?id=${id}`, { headers }))
const photos = async (id: string) => (await read(pool)).jobs.find((j) => j.id === id)!.photos
const remove = async (code: string, photo: string) => (await (await booking(new Request('http://test/api/booking', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'removePhoto', code, photo }) }))).json()) as Reply

it('a photo opens for its visit and for the owner, and for nobody else', async () => {
  const id = newCode(24)
  const reply = await add(ANA, id, picture(7))
  expect(reply.state.jobs.find((j) => j.code === ANA)!.photos).toEqual([id])
  for (const headers of [{ 'x-visit': ANA }, { cookie: OWNER }]) {
    const response = await open(id, headers)
    expect(Buffer.from(await response.arrayBuffer()).equals(picture(7))).toBe(true)
    expect(Object.fromEntries(response.headers)).toMatchObject({ 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store' })
  }
  const status = async (headers: object) => (await open(id, headers)).status
  expect(await Promise.all([status({}), status({ 'x-visit': LUIS }), status({ 'x-visit': newCode() }), status({ 'x-visit': BLOCK }), status({ cookie: 'x' })])).toEqual([401, 404, 404, 404, 401])
  // Other customers do not even learn that it exists.
  expect(JSON.stringify(await (await booking(new Request('http://test/api/booking', { headers: { 'x-visit': LUIS } }))).json())).not.toContain(id)
})

it('sent again after a lost answer, a photo is saved once', async () => {
  const id = newCode(24)
  await Promise.all([add(ANA, id), add(ANA, id), add(ANA, id)])
  expect((await add(ANA, id)).problem).toBeUndefined()
  expect(await photos('ana')).toEqual([id])
})

it('a visit holds four photos, even when they arrive together', async () => {
  const replies = await Promise.all(Array.from({ length: 7 }, () => add(ANA)))
  expect(replies.filter((r) => r.problem === 'photo')).toHaveLength(3)
  expect(await photos('ana')).toHaveLength(4)
})

it('only the visit itself adds or removes, and only while it is open', async () => {
  const id = newCode(24)
  await add(ANA, id)
  await remove(LUIS, id)
  expect(await photos('ana')).toEqual([id])
  for (const code of [BLOCK, OLD, newCode()]) expect((await add(code)).problem).toBe('not-allowed')
  await remove(ANA, id)
  await remove(ANA, id)
  expect((await pool.query('select 1 from photos')).rowCount).toBe(0)
  expect((await open(id, { cookie: OWNER })).status).toBe(404)
})

it('a photo number of another visit cannot be taken over', async () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
  const id = newCode(24)
  await add(ANA, id, picture(1))
  expect((await send(LUIS, id, picture(2))).status).toBe(500)
  expect(await photos('luis')).toEqual([])
  expect(Buffer.from(await (await open(id, { 'x-visit': ANA })).arrayBuffer()).equals(picture(1))).toBe(true)
  quiet.mockRestore()
})

it('refuses other files, big files and requests from other websites', async () => {
  const status = async (...a: Parameters<typeof send>) => (await send(...a)).status
  expect(await status(ANA, newCode(24), Buffer.from('<svg onload=alert(1)>'))).toBe(400)
  expect(await status(ANA, newCode(24), picture(1, 3_000_001))).toBe(413)
  expect(await status(ANA, newCode(24), picture(), { 'content-type': 'text/plain' })).toBe(415)
  expect(await status(ANA, '../x')).toBe(400)
  expect(await status('', newCode(24))).toBe(400)
  expect((await api(new Request(`http://test/api/photo?id=${newCode(24)}`, { method: 'DELETE' }))).status).toBe(405)
  expect((await pool.query('select 1 from photos')).rowCount).toBe(0)
})

it('photos leave with their visit, and other changes keep them', async () => {
  const id = newCode(24)
  await add(ANA, id)
  await update(pool, (s) => ({ ...s, jobs: s.jobs.map((j) => ({ ...j, note: 'x' })) }), now)
  expect(await photos('ana')).toEqual([id])
  await pool.query(`delete from jobs where id = 'ana'`)
  expect((await pool.query('select 1 from photos')).rowCount).toBe(0)
})

it('when the space for photos is full, bookings still work', async () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
  await add(ANA)
  const real = pool.query.bind(pool)
  const spy = vi.spyOn(pool, 'query').mockImplementation(((sql: string, ...rest: []) => (String(sql).includes('sum(size)') ? Promise.resolve({ rows: [{ total: 249_999_000 }] }) : real(sql, ...rest))) as never)
  expect((await add(ANA)).problem).toBe('photo')
  spy.mockRestore()
  quiet.mockRestore()
  expect(await photos('ana')).toHaveLength(1)
})
