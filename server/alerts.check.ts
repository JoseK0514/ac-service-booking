import pg from 'pg'
import { afterAll, beforeEach, expect, inject, it, vi } from 'vitest'
import * as b from '../src/domain/bookings.ts'
import { priceFor } from '../src/domain/pricing.ts'
import { defaultSettings } from '../src/domain/seed.ts'
import { at } from '../src/domain/time.ts'
import type { Slot } from '../src/domain/types.ts'
import { createAlerts } from './alerts.ts'
import { createApi, createOwnerApi, type Reply } from './api.ts'
import { read, run, update } from './data.ts'
import { MailError, resend, type Mail, type Mailer } from './mail.ts'

const SITE = 'https://booking.example'
const OWNERS = ['dueno@example.com']
const TUE = '2027-02-02'
const MINUTE = 60_000
let now = at(TUE, 9 * 60)

const pool = new pg.Pool({ connectionString: inject('url'), max: 12 })
afterAll(() => pool.end())

/** Stands in for Resend. Like the real one, a repeated key returns the first email. */
const sent: (Mail & { id: string })[] = []
const canceled: string[] = []
let trouble: (() => Error | null) = () => null
const mailer: Mailer = {
  async send(mail) {
    const error = trouble()
    if (error) throw error
    const same = sent.find((m) => m.key === mail.key)
    if (same) return same.id
    sent.push({ ...mail, id: `mail-${sent.length}` })
    return sent.at(-1)!.id
  },
  cancel: async (id) => void canceled.push(id),
}
let work: Promise<unknown>[] = []
const make = (m: Mailer | null = mailer) => createAlerts({ pool, site: SITE, owners: OWNERS, mailer: m, defer: (w) => void work.push(w), wait: async () => {} })
const settle = async () => { while (work.length) await work.shift() }
const alerts = make()
const customers = createApi(pool, alerts, () => now)
const owner = createOwnerApi(pool, { signedIn: async () => true, site: SITE }, alerts, () => now)

const slot = (date: string, hour: number): Slot => ({ id: `${date}-${hour}`, date, town: 'caguas', start: hour * 60, end: hour * 60 + 60 })
const [wed10, wed13, thu10] = [slot('2027-02-03', 10), slot('2027-02-03', 13), slot('2027-02-04', 10)]
beforeEach(async () => {
  now = at(TUE, 9 * 60)
  sent.length = canceled.length = 0
  trouble = () => null
  work = []
  await pool.query('truncate jobs, openings, draft_weeks, closed_days, price_changes, services, towns cascade')
  await update(pool, (s) => ({ ...s, settings: defaultSettings(), published: [wed10, wed13, thu10], drafts: {} }), now)
})

const details = { name: 'Ana Demo', phone: '787-555-0177', address: 'Calle Prueba 5', area: 'Urb. Demo', landmark: 'Casa azul', floor: null, gate: false }
const form = () => ({ action: 'submit', key: b.newCode(), lang: 'en', service: 'install', town: 'caguas', units: 1, unitType: null, opening: wed10.id, details, seenPrice: priceFor(defaultSettings().services[0], 1, 'caguas') })
const post = async (body: unknown, api = customers) => {
  const reply = (await (await api(new Request(`${SITE}/api`, { method: 'POST', headers: { 'content-type': 'application/json', origin: SITE }, body: JSON.stringify(body) }))).json()) as Reply
  await settle()
  return reply
}
const look = async (seen = true) => {
  const reply = (await (await owner(new Request(SITE, { headers: seen ? { 'x-seen': '1' } : {} }))).json()) as Reply
  await settle()
  return reply
}
const book = async () => (await post(form())).code!
const jobOf = async (code: string) => (await read(pool)).jobs.find((j) => j.code === code)!
const subjects = () => sent.filter((m) => !m.at).map((m) => m.subject)

it('a new request sends one email now, another in 30 minutes and a reminder an hour before the deadline', async () => {
  await book()
  expect(sent).toMatchObject([
    { to: OWNERS, subject: 'Solicitud nueva: Instalar un aire en Caguas' },
    { to: OWNERS, subject: 'Sin ver / Not seen yet: Solicitud nueva: Instalar un aire en Caguas', at: now + 30 * MINUTE },
    { to: OWNERS, subject: 'Queda 1 hora / 1 hour left: Solicitud nueva: Instalar un aire en Caguas', at: at(TUE, 18 * 60) },
  ])
  expect(sent[0].text).toContain('miércoles, 3 de febrero, 10:00 – 11:00 AM')
  expect(sent[0].text).toContain('Contesta antes de: martes, 2 de febrero, 7:00 PM')
  expect(sent[0].text).toContain(`${SITE}/#hoy`)
})

it('emails carry no name, phone, address or private link', async () => {
  const code = await book()
  const job = await jobOf(code)
  const all = JSON.stringify(sent)
  for (const secret of ['Ana', '5550177', '555-0177', 'Calle Prueba', 'Urb. Demo', 'Casa azul', code, job.id]) expect(all).not.toContain(secret)
})

it('opening Today stops the second email. Another screen, or a phone left alone, does not', async () => {
  await book()
  now += 5 * MINUTE
  await look(false)
  expect(canceled).toEqual([])
  await look()
  await look()
  expect(canceled).toEqual(['mail-1'])
})

it('answering a job stops its second email only', async () => {
  const code = await book()
  await post({ action: 'call', key: b.newCode(), lang: 'es', service: null, town: '', units: 1, unitType: null, name: 'Eva Demo', phone: '787-555-0190', bestTime: '' })
  expect(subjects()).toEqual(['Solicitud nueva: Instalar un aire en Caguas', 'Piden que los llames: visita'])
  await post({ action: 'confirm', id: (await jobOf(code)).id, opening: wed10.id }, owner)
  expect(canceled).toEqual(['mail-1', 'mail-2'])
})

it('looking does not stop the reminder. Answering does, once', async () => {
  const code = await book()
  await look()
  expect(canceled).toEqual(['mail-1'])
  now += 60 * MINUTE
  const { id } = await jobOf(code)
  await post({ action: 'decline', id, opening: wed10.id }, owner)
  await post({ action: 'decline', id, opening: wed10.id }, owner)
  expect(canceled).toEqual(['mail-1', 'mail-2'])
})

it('sends the reminder even when the owner already saw the request', async () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
  trouble = () => new MailError(503)
  const code = await book()
  await look()
  trouble = () => null
  now += 2 * MINUTE
  await post({ action: 'edit', code, pin: '18.2,-66.0' })
  expect(sent.map((m) => [m.subject.split(':')[0], m.at])).toEqual([['Queda 1 hora / 1 hour left', at(TUE, 18 * 60)]])
  quiet.mockRestore()
})

it('a call has no deadline, and a deadline under an hour away gets no reminder', async () => {
  await post({ action: 'call', key: b.newCode(), lang: 'es', service: null, town: '', units: 1, unitType: null, name: 'Eva Demo', phone: '787-555-0190', bestTime: '' })
  await update(pool, (s) => ({ ...s, settings: { ...s.settings, replyBy: 9 * 60 + 45 } }), now)
  await book()
  expect(sent.filter((m) => m.key?.endsWith('-3'))).toEqual([])
})

it('each change a customer makes sends one email, and a repeat sends none', async () => {
  const code = await book()
  const twice = async (body: object) => { await post(body); await post(body) }
  const offerTo = async (s: Slot) => { const j = await jobOf(code); const r = await run(pool, (x, t) => b.offer(x, j.id, [s], t), now); if (!r.ok) throw new Error(r.problem) }
  await twice({ action: 'change', code, opening: wed13.id })
  await offerTo(thu10)
  await twice({ action: 'answer', code, accept: false, opening: thu10.id })
  await offerTo(thu10)
  await twice({ action: 'answer', code, accept: true, opening: thu10.id })
  await twice({ action: 'edit', code, pin: '18.2,-66.0' })
  await twice({ action: 'change', code, opening: wed10.id })
  await twice({ action: 'cancel', code })
  expect(subjects().map((s) => s.split(':')[0])).toEqual(['Solicitud nueva', 'Piden otra hora', 'No les sirve tu hora', 'Aceptaron tu hora', 'Piden otra hora', 'Cancelaron'])
  // Every scheduled one was stopped, because a newer change replaced it.
  expect(canceled.sort()).toEqual(sent.filter((m) => m.at).map((m) => m.id).sort())
})

it('an offer that ran out is not reported as rejected', async () => {
  const code = await book()
  const job = await jobOf(code)
  await run(pool, (s, t) => b.offer(s, job.id, [wed13], t), now)
  sent.length = 0
  now = at('2027-02-03', 8 * 60)
  await post({ action: 'edit', code, pin: '18.2,-66.0' })
  expect(sent).toEqual([])
})

it('the customer gets an answer when the email fails, and the alert goes out later, once', async () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
  let tries = 0
  trouble = () => { tries++; return new MailError(503) }
  const code = await book()
  expect((await jobOf(code)).status).toBe('requested')
  expect(tries).toBe(3)
  expect((await look(false)).mailFailing).toBe(true)
  now += 2 * MINUTE
  trouble = () => null
  await post({ action: 'edit', code, pin: '18.2,-66.0' })
  await post({ action: 'edit', code, pin: '18.3,-66.0' })
  expect(sent).toHaveLength(3)
  now += 2 * MINUTE
  expect((await look(false)).mailFailing).toBe(false)
  quiet.mockRestore()
})

it('a refused email is not repeated, and logs show no email address', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  let tries = 0
  trouble = () => { tries++; return new MailError(403) }
  await book()
  expect(tries).toBe(1)
  expect(JSON.stringify(log.mock.calls)).toContain('Resend answered 403')
  expect(JSON.stringify(log.mock.calls)).not.toContain('@')
  log.mockRestore()
})

it('two servers at once send one email', async () => {
  await customers(new Request(`${SITE}/api`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form()) }))
  make().later(now)
  make().later(now)
  await settle()
  expect(sent).toHaveLength(3)
})

it('a server that stops while sending counts as a failed email after a minute', async () => {
  const stopped = createApi(pool, createAlerts({ pool, site: SITE, owners: OWNERS, mailer: { send: () => new Promise(() => {}), cancel: async () => {} }, defer: () => {} }), () => now)
  await stopped(new Request(`${SITE}/api`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form()) }))
  await vi.waitFor(async () => expect((await pool.query('select 1 from alerts where tried_at is not null')).rowCount).toBe(1))
  expect(await alerts.failing(now)).toBe(false)
  now += 2 * MINUTE
  expect(await alerts.failing(now)).toBe(true)
})

it('without an email service, booking works and the owner is told', async () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
  const none = make(null)
  await post(form(), createApi(pool, none, () => now))
  now += 2 * MINUTE
  const reply = (await (await createOwnerApi(pool, { signedIn: async () => true, site: SITE }, none, () => now)(new Request(SITE, { headers: { 'x-seen': '1' } }))).json()) as Reply
  await settle()
  expect(reply.state.jobs).toHaveLength(1)
  expect(await none.failing(now)).toBe(true)
  quiet.mockRestore()
})

it('talks to Resend the way its manual says', async () => {
  const calls: [string, RequestInit][] = []
  const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => { calls.push([String(url), init!]); return Response.json({ id: 'abc' }) })
  expect(resend({ RESEND_API_KEY: 'k' })).toBeNull()
  const real = resend({ RESEND_API_KEY: 'k', EMAIL_FROM: 'JR <a@example.com>' })!
  expect(await real.send({ to: OWNERS, subject: 'S', text: 'T', key: 'once', at: now })).toBe('abc')
  await real.cancel('abc')
  expect(calls[0][0]).toBe('https://api.resend.com/emails')
  expect(calls[0][1].headers).toMatchObject({ authorization: 'Bearer k', 'idempotency-key': 'once' })
  expect(JSON.parse(calls[0][1].body as string)).toEqual({ from: 'JR <a@example.com>', to: OWNERS, subject: 'S', text: 'T', scheduled_at: '2027-02-02T13:00:00.000Z' })
  expect([calls[1][0], calls[1][1].method]).toEqual(['https://api.resend.com/emails/abc/cancel', 'POST'])
  spy.mockResolvedValueOnce(new Response('', { status: 429 }))
  await expect(real.send({ to: OWNERS, subject: 'S', text: 'T' })).rejects.toMatchObject({ again: true })
  spy.mockRestore()
})
