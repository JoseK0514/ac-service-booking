import pg from 'pg'
import { afterAll, beforeEach, expect, inject, it, vi } from 'vitest'
import * as b from '../src/domain/bookings.ts'
import { priceFor } from '../src/domain/pricing.ts'
import { defaultSettings } from '../src/domain/seed.ts'
import { at } from '../src/domain/time.ts'
import type { Slot } from '../src/domain/types.ts'
import { createApi, type Reply } from './api.ts'
import { createAlerts } from './alerts.ts'
import { read, run, update } from './data.ts'

const TUE = '2027-02-02'
const WED = '2027-02-03'
const THU = '2027-02-04'
let now = at(TUE, 9 * 60)

const pool = new pg.Pool({ connectionString: inject('url'), max: 12 })
// The emails have their own checks in alerts.check.ts.
const quiet = createAlerts({ pool, site: 'http://test', owners: [], mailer: null, defer: () => {} })
afterAll(() => pool.end())
const api = createApi(pool, quiet, () => now)

const slot = (date: string, hour: number): Slot => ({ id: `${date}-${hour}`, date, town: 'caguas', start: hour * 60, end: hour * 60 + 60 })
const [wed10, wed13, thu10] = [slot(WED, 10), slot(WED, 13), slot(THU, 10)]

beforeEach(async () => {
  now = at(TUE, 9 * 60)
  await pool.query('truncate jobs, openings, draft_weeks, closed_days, price_changes, services, towns cascade')
  await update(pool, (s) => ({ ...s, settings: defaultSettings(), published: [wed10, wed13, thu10], drafts: { '2027-02-08': [{ ...slot('2027-02-09', 8), id: 'secret-draft' }] } }), now)
})

const details = { name: 'Ana Demo', phone: '787-555-0177', address: 'Calle Prueba 5', area: 'Urb. Demo', landmark: 'Casa azul', floor: null, gate: false }
const form = (opening = wed10.id, extra = {}) => ({ action: 'submit', key: b.newCode(), lang: 'es', service: 'install', town: 'caguas', units: 1, unitType: null, opening, details, seenPrice: priceFor(defaultSettings().services[0], 1, 'caguas'), ...extra })

const raw = (body: string, headers: Record<string, string> = { 'content-type': 'application/json' }) => api(new Request('http://test/api/booking', { method: 'POST', headers, body }))
const post = async (body: unknown) => (await (await raw(JSON.stringify(body))).json()) as Reply
const get = async (code?: string) => (await (await api(new Request('http://test/api/booking', { headers: code ? { 'x-visit': code } : {} }))).json()) as Reply
const mine = (reply: Reply) => reply.state.jobs.filter((j) => j.id !== 'busy')
const book = async (opening?: string, extra?: object) => {
  const reply = await post(form(opening, extra))
  if (!reply.code) throw new Error(reply.problem ?? 'refused')
  return reply.code
}
const jobId = async (code: string) => (await read(pool)).jobs.find((j) => j.code === code)!.id

it('shows open and busy times to everyone, and nothing about people', async () => {
  const code = await book()
  const [job] = (await read(pool)).jobs
  await run(pool, (s, t) => b.edit(s, job.id, { note: 'Nota del dueño' }, 'owner', t), now)
  await update(pool, (s) => ({ ...s, settings: { ...s.settings, priceLog: [{ at: now, service: 'install', from: '', to: 'secret-log' }] } }), now)
  const reply = await get()
  const sent = JSON.stringify(reply)
  for (const secret of [code, job.id, job.key, 'Ana', '5550177', 'Calle Prueba', 'Urb. Demo', 'Casa azul', 'Nota', 'secret-draft', 'secret-log']) expect(sent).not.toContain(secret)
  expect(reply.state.published).toHaveLength(3)
  expect(reply.state.jobs.flatMap((j) => j.slots)).toEqual([{ id: '', date: WED, town: '', start: 600, end: 660 }])
})

it('shows one visit per private link, without the owner’s records', async () => {
  const code = await book()
  await book(thu10.id, { details: { ...details, name: 'Luis Demo', phone: '787-555-0188', address: 'Otra 9' } })
  await run(pool, (s, t) => b.edit(s, s.jobs.find((j) => j.code === code)!.id, { note: 'Nota del dueño' }, 'owner', t), now)
  const reply = await get(code)
  expect(mine(reply)).toMatchObject([{ code, name: 'Ana Demo', address: 'Calle Prueba 5', key: '', note: '', history: [], sent: [], quote: null }])
  for (const secret of ['Luis', '5550188', 'Otra 9', 'Nota']) expect(JSON.stringify(reply)).not.toContain(secret)
})

it('a wrong link, an owner’s block or a job number opens nothing', async () => {
  const code = await book()
  const block = await run(pool, (s, t) => b.quickAdd(s, { kind: 'block', slots: [thu10], note: 'Médico' }, t), now)
  if (!block.ok) throw new Error(block.problem)
  for (const wrong of ['x', b.newCode(), code.toUpperCase() + '1', block.job.code, await jobId(code), "' or 1=1 --"]) expect(mine(await get(wrong))).toEqual([])
  expect((await post({ action: 'cancel', code: block.job.code })).problem).toBe('not-allowed')
})

it('sending again after a lost answer returns the same visit', async () => {
  const f = form()
  const replies = [...(await Promise.all([post(f), post(f), post(f)])), await post(f)]
  expect(new Set(replies.map((r) => r.code)).size).toBe(1)
  expect((await read(pool)).jobs).toHaveLength(1)
})

it('the last opening goes to one of two people, and the other sees it taken', async () => {
  const other = { ...details, phone: '787-555-0188' }
  const replies = await Promise.all([post(form()), post(form(wed10.id, { details: other }))])
  expect(replies.map((r) => r.problem ?? 'saved').sort()).toEqual(['saved', 'taken'])
  const lost = replies.find((r) => r.problem)!
  expect(lost.code).toBeUndefined()
  expect(mine(lost)).toEqual([])
})

it('repeated answers from a weak signal change nothing twice', async () => {
  const code = await book()
  const id = await jobId(code)
  await run(pool, (s, t) => b.offer(s, id, [thu10], t), now)
  const accept = { action: 'answer', code, accept: true, opening: thu10.id }
  for (const reply of [await post(accept), await post(accept)]) expect(mine(reply)[0]).toMatchObject({ status: 'confirmed', slots: [thu10] })
  const change = { action: 'change', code, opening: wed13.id }
  for (const reply of [await post(change), await post(change)]) expect(mine(reply)[0]).toMatchObject({ status: 'confirmed', slots: [thu10], proposal: { by: 'customer', slots: [wed13] } })
  for (const reply of [await post({ action: 'cancel', code }), await post({ action: 'cancel', code })]) expect(mine(reply)[0].status).toBe('canceled')
  // Requested, offered, accepted, asked for a change, canceled.
  expect((await read(pool)).jobs[0].history).toHaveLength(5)
})

it('an old page cannot accept an offer the owner has replaced', async () => {
  const code = await book()
  const id = await jobId(code)
  await run(pool, (s, t) => b.offer(s, id, [thu10], t), now)
  await run(pool, (s, t) => b.offer(s, id, [wed13], t), now)
  const reply = await post({ action: 'answer', code, accept: true, opening: thu10.id })
  expect(reply.problem).toBe('not-allowed')
  expect(mine(reply)[0]).toMatchObject({ status: 'offered', proposal: { slots: [wed13] } })
})

it('opening the page after the deadline shows it late without writing', async () => {
  const code = await book(thu10.id)
  now = at(TUE, 19 * 60 + 1)
  expect(mine(await get(code))[0].status).toBe('late')
  expect((await read(pool)).jobs[0].status).toBe('requested')
})

it('a call request needs no time and keeps no price from the browser', async () => {
  const reply = await post({ action: 'call', key: b.newCode(), lang: 'en', service: 'repair', town: 'nowhere', units: 1, unitType: null, name: 'Eva Demo', phone: '787-555-0199', bestTime: 'morning', price: { amount: 1 }, status: 'confirmed' })
  expect(mine(reply)[0]).toMatchObject({ status: 'call', town: '', slots: [], bestTime: 'morning', price: { amount: null } })
})

it('customers can add a map pin, but no notes, prices, photos or status', async () => {
  const code = await book()
  const reply = await post({ action: 'edit', code, pin: '18.2,-66.0', note: 'x', status: 'confirmed', price: null, photos: ['data:x'] })
  expect(mine(reply)[0].pin).toContain('18.2,-66.0')
  expect((await read(pool)).jobs[0]).toMatchObject({ status: 'requested', note: '', photos: [], price: { amount: null } })
  expect((await post({ action: 'edit', code, pin: 'https://evil.example/maps' })).problem).toBe('missing')
})

it('refuses anything unexpected and saves nothing', async () => {
  const bad: unknown[] = [
    null, [], 'x', {}, { action: 'confirm', code: b.newCode() }, { action: 'update' }, { action: '__proto__' },
    form(wed10.id, { units: 99 }), form(wed10.id, { units: '1' }), form(wed10.id, { key: 'short' }), form(wed10.id, { lang: 'fr' }), form(wed10.id, { opening: { id: 1 } }),
    form(wed10.id, { details: { ...details, name: 'x'.repeat(81) } }), form(wed10.id, { details: { ...details, gate: 'yes' } }), form(wed10.id, { details: { ...details, address: 'a\0b' } }), form(wed10.id, { seenPrice: null }),
    { action: 'edit', code: b.newCode() },
  ]
  for (const body of bad) expect([body, (await raw(JSON.stringify(body))).status]).toEqual([body, 400])
  expect((await raw('{')).status).toBe(400)
  expect((await raw(' '.repeat(20_001))).status).toBe(413)
  // A form on another website can only send other content types.
  expect((await raw(JSON.stringify(form()), { 'content-type': 'text/plain' })).status).toBe(415)
  expect((await api(new Request('http://test/api/booking', { method: 'DELETE' }))).status).toBe(405)
  expect((await post(form(wed10.id, { town: 'nowhere' }))).problem).toBe('taken')
  expect((await post(form('nothing'))).problem).toBe('taken')
  expect((await read(pool)).jobs).toEqual([])
})

it('a database failure says nothing about the customer', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const closed = new pg.Pool({ connectionString: 'postgres://nobody:hunter2@127.0.0.1:1/none' })
  const response = await createApi(closed, quiet, () => now)(new Request('http://test/api/booking', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form()) }))
  expect([response.status, await response.json()]).toEqual([500, { error: 'server' }])
  for (const secret of ['Ana', '0177', 'hunter2']) expect(JSON.stringify(log.mock.calls)).not.toContain(secret)
  log.mockRestore()
  await closed.end()
})
