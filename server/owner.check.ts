import pg from 'pg'
import { afterAll, beforeEach, expect, inject, it, vi } from 'vitest'
import { blankJob, newCode } from '../src/domain/bookings.ts'
import { defaultSettings } from '../src/domain/seed.ts'
import { at } from '../src/domain/time.ts'
import type { Job, Service, Slot, State } from '../src/domain/types.ts'
import { createApi, createOwnerApi, type Reply } from './api.ts'
import { createAuth } from './auth.ts'
import { createAlerts } from './alerts.ts'
import { read, update } from './data.ts'
import { originalAddress, siteAuth } from './site.ts'

const SITE = 'https://booking.example'
const OWNER = 'dueno@example.com'
const TUE = '2027-02-02'
const WED = '2027-02-03'
const THU = '2027-02-04'
const WEEK = '2027-02-01'
const NEXT = '2027-02-08'
const now = at(TUE, 9 * 60)

const pool = new pg.Pool({ connectionString: inject('url'), max: 12 })
// The emails have their own checks in alerts.check.ts.
const quiet = createAlerts({ pool, site: 'http://test', owners: [], mailer: null, defer: () => {} })
afterAll(() => pool.end())

const links: { email: string; url: string }[] = []
const options = { pool, site: SITE, secret: `${newCode(40)}`, owners: [OWNER], sendLink: async (email: string, url: string) => void links.push({ email, url }) }
const auth = createAuth(options)
const api = createOwnerApi(pool, auth, quiet, () => now)

const slot = (date: string, hour: number): Slot => ({ id: `${date}-${hour}`, date, start: hour * 60, end: hour * 60 + 60 })
const [wed10, wed13, thu10] = [slot(WED, 10), slot(WED, 13), slot(THU, 10)]
const job = (id: string, fields: Partial<Job>): Job => blankJob(now, { id, name: `${id} Demo`, phone: '+17875550177', address: 'Calle Prueba 5', service: 'install', town: 'Caguas', replyBy: at(TUE, 19 * 60), ...fields })
const booked = (id: string, s: Slot) => job(id, { status: 'confirmed', slots: [s], replyBy: null })

const start = (change: Partial<State> = {}) => update(pool, (s) => ({ ...s, settings: defaultSettings(), published: [wed10, wed13, thu10], drafts: {}, closed: [], jobs: [], ...change }), now)
beforeEach(async () => {
  links.length = 0
  await pool.query('truncate jobs, openings, draft_weeks, closed_days, price_changes, services, auth_users, auth_links, auth_attempts cascade')
  await start()
})

let caller = 0
/** Calls the sign-in as a browser on our site, from a new address each time. */
const call = (path: string, { body, cookie = '', ip = `10.0.0.${++caller % 250}`, origin = SITE }: { body?: unknown; cookie?: string; ip?: string; origin?: string } = {}) =>
  auth.handler(new Request(`${SITE}/api/auth${path}`, { method: body ? 'POST' : 'GET', headers: { origin, cookie, 'x-real-ip': ip, 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) }))
const askLink = (email = OWNER, extra = {}) => call('/sign-in/magic-link', { body: { email }, ...extra })
const token = () => links.at(-1)!.url.split('#entrar-')[1]
const open = (t = token()) => call(`/magic-link/verify?token=${t}`)
const cookies = (r: Response) => r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
async function enter() {
  await askLink()
  const response = await open()
  expect(response.status).toBe(200)
  return cookies(response)
}

const get = (cookie = '') => api(new Request(`${SITE}/api/owner`, { headers: { cookie } }))
const raw = (cookie: string, body: unknown, headers = {}) => api(new Request(`${SITE}/api/owner`, { method: 'POST', headers: { cookie, origin: SITE, 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }))
const act = async (cookie: string, body: unknown) => {
  const response = await raw(cookie, body)
  expect([body, response.status]).toEqual([body, 200])
  return (await response.json()) as Reply
}
const saved = async (id: string) => (await read(pool)).jobs.find((j) => j.id === id)!

it('without a session, nothing is shown or saved', async () => {
  await start({ jobs: [job('ana', { slots: [wed10] })] })
  for (const cookie of ['', '__Secure-better-auth.session_token=abc.def', 'better-auth.session_token=x']) {
    const response = await get(cookie)
    expect([response.status, await response.json()]).toEqual([401, { error: 'sign-in' }])
    expect((await raw(cookie, { action: 'confirm', id: 'ana', opening: wed10.id })).status).toBe(401)
  }
  expect((await saved('ana')).status).toBe('requested')
})

it('the owner signs in with a link that works once', async () => {
  const cookie = await enter()
  expect(links).toMatchObject([{ email: OWNER }])
  expect(links[0].url.startsWith(`${SITE}/#entrar-`)).toBe(true)
  expect((await get(cookie)).status).toBe(200)
  const again = await open()
  expect([again.status, cookies(again)]).toEqual([302, ''])
  // The saved form of the link cannot open anything by itself.
  await askLink()
  const { rows } = await pool.query('select * from auth_links')
  expect(JSON.stringify(rows)).not.toContain(token())
})

it('the session cookie stays away from scripts and other websites', async () => {
  await askLink()
  const [cookie] = (await open()).headers.getSetCookie()
  for (const part of [/^__Secure-/, /HttpOnly/i, /; Secure/i, /SameSite=Lax/i]) expect(cookie).toMatch(part)
})

it('an expired link opens nothing', async () => {
  await askLink()
  await pool.query(`update auth_links set "expiresAt" = now() - interval '1 second'`)
  expect((await open()).status).toBe(302)
  expect((await pool.query('select 1 from auth_sessions')).rowCount).toBe(0)
})

it('another email gets the same answer, no link and no account', async () => {
  const [mine, other] = [await askLink(OWNER.toUpperCase()), await askLink('otra@example.com')]
  expect([other.status, await other.text()]).toEqual([mine.status, await mine.text()])
  expect(links).toHaveLength(1)
  expect((await pool.query('select 1 from auth_links')).rowCount).toBe(1)
  expect((await open()).status).toBe(200)
  for (const path of ['/sign-up/email', '/sign-in/email']) expect((await call(path, { body: { email: OWNER, password: 'x'.repeat(12), name: 'x' } })).ok).toBe(false)
  expect((await pool.query('select email from auth_users')).rows).toEqual([{ email: OWNER }])
})

it('too many requests stop, and the inbox gets at most five live links', async () => {
  for (let i = 0; i < 8; i++) await askLink()
  expect(links).toHaveLength(5)
  const tries = []
  for (let i = 0; i < 7; i++) tries.push((await askLink('otra@example.com', { ip: '10.9.9.9' })).status)
  expect(tries).toEqual([200, 200, 200, 200, 200, 429, 429])
})

it('signing out, or leaving the owner list, closes access at once', async () => {
  const [cookie, second] = [await enter(), await enter()]
  const without = createOwnerApi(pool, createAuth({ ...options, owners: ['nueva@example.com'] }), quiet, () => now)
  expect((await without(new Request(`${SITE}/api/owner`, { headers: { cookie } }))).status).toBe(401)
  expect((await call('/sign-out', { body: {}, cookie })).status).toBe(200)
  expect([(await get(cookie)).status, (await get(second)).status]).toEqual([401, 200])
})

it('another website cannot use the owner’s session', async () => {
  await start({ jobs: [job('ana', { slots: [wed10] })] })
  const cookie = await enter()
  const confirm = { action: 'confirm', id: 'ana', opening: wed10.id }
  for (const headers of [{ origin: 'https://evil.example' }, { origin: '' }]) expect((await raw(cookie, confirm, headers)).status).toBe(403)
  expect((await raw(cookie, confirm, { 'content-type': 'text/plain' })).status).toBe(415)
  expect((await call('/sign-out', { body: {}, cookie, origin: 'https://evil.example' })).status).toBe(403)
  expect((await saved('ana')).status).toBe('requested')
  expect((await get(cookie)).status).toBe(200)
})

it('a passkey needs a session to be added', async () => {
  expect((await call('/passkey/generate-register-options')).status).toBe(401)
  const reply = await call('/passkey/generate-register-options', { cookie: await enter() })
  expect(await reply.json()).toMatchObject({ rp: { id: 'booking.example' }, authenticatorSelection: { userVerification: 'required', residentKey: 'required' } })
})

it('customers still get nothing about the owner or other people', async () => {
  await start({ jobs: [job('ana', { slots: [wed10] })] })
  await enter()
  const reply = await (await createApi(pool, quiet, () => now)(new Request(`${SITE}/api/booking`))).text()
  for (const secret of ['ana', OWNER, 'Calle Prueba']) expect(reply).not.toContain(secret)
})

it('confirms once, and never a time the owner did not see', async () => {
  await start({ jobs: [job('ana', { slots: [wed10] })] })
  const cookie = await enter()
  const old = { action: 'confirm', id: 'ana', opening: wed10.id }
  // The customer moves to Thursday while the owner still sees Wednesday.
  await update(pool, (s) => ({ ...s, jobs: [{ ...s.jobs[0], slots: [thu10] }] }), now)
  for (const action of ['confirm', 'decline']) expect((await act(cookie, { ...old, action })).problem).toBe('not-allowed')
  const seen = { ...old, opening: thu10.id }
  for (const reply of [await act(cookie, seen), await act(cookie, seen)]) expect(reply.state.jobs[0]).toMatchObject({ status: 'confirmed', slots: [thu10] })
  expect((await saved('ana')).history).toHaveLength(1)
})

it('answers a time change, and does not overwrite one that just arrived', async () => {
  const asked = { by: 'customer' as const, slots: [thu10], until: at(TUE, 19 * 60) }
  await start({ jobs: [{ ...booked('ana', wed10), proposal: asked }, { ...booked('luis', wed13), proposal: { ...asked, slots: [slot(THU, 13)] } }] })
  const cookie = await enter()
  expect((await act(cookie, { action: 'cancel', id: 'ana', opening: wed10.id })).problem).toBe('not-allowed')
  expect((await act(cookie, { action: 'offer', id: 'ana', opening: wed13.id })).problem).toBe('not-allowed')
  expect((await act(cookie, { action: 'confirm', id: 'ana', opening: wed10.id })).problem).toBe('not-allowed')
  await act(cookie, { action: 'confirm', id: 'ana', opening: thu10.id })
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'keep', id: 'luis' })
  expect([(await saved('ana')).slots, (await saved('luis')).slots, (await saved('luis')).proposal]).toEqual([[thu10], [wed13], null])
})

it('offers and schedules only open times', async () => {
  await start({ jobs: [job('ana', { slots: [wed10] }), booked('luis', wed13), job('eva', { status: 'call', source: 'call', replyBy: null })] })
  const cookie = await enter()
  expect((await act(cookie, { action: 'offer', id: 'ana', opening: wed13.id })).problem).toBe('taken')
  expect((await act(cookie, { action: 'offer', id: 'ana', opening: 'nothing' })).problem).toBe('taken')
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'offer', id: 'ana', opening: thu10.id })
  expect(await saved('ana')).toMatchObject({ status: 'offered', proposal: { by: 'owner', slots: [thu10] }, history: [{}] })
  expect((await act(cookie, { action: 'schedule', id: 'eva', opening: thu10.id })).problem).toBe('taken')
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'schedule', id: 'eva', opening: wed10.id })
  expect(await saved('eva')).toMatchObject({ status: 'confirmed', slots: [wed10], history: [{}] })
})

it('a quick visit or block sent twice is saved once', async () => {
  const cookie = await enter()
  const visit = { action: 'add', key: newCode(), kind: 'visit', opening: wed10.id, name: 'Eva Demo', phone: '' }
  await Promise.all([act(cookie, visit), act(cookie, visit)])
  await act(cookie, { ...visit, key: newCode(), kind: 'block', opening: wed13.id, name: '' })
  expect((await act(cookie, { ...visit, key: newCode() })).problem).toBe('taken')
  expect((await act(cookie, { ...visit, key: newCode(), opening: thu10.id, name: '', phone: '123' })).problem).toBe('phone')
  expect((await read(pool)).jobs.map((j) => j.status)).toEqual(['confirmed', 'blocked'])
  const [, block] = (await read(pool)).jobs
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'cancel', id: block.id, opening: wed13.id })
  expect((await saved(block.id)).status).toBe('canceled')
})

it('owner and customer race for the last opening, and one wins', async () => {
  const cookie = await enter()
  const customer = createApi(pool, quiet, () => now)
  const book = async () => {
    const price = { type: null, amount: null, units: 1, ivu: null, credited: false, covers: { es: '', en: '' } }
    const body = { action: 'submit', key: newCode(), lang: 'es', service: 'install', units: 1, unitType: null, opening: wed10.id, details: { name: 'Ana', phone: '787-555-0166', address: 'x', area: '', town: 'Caguas', landmark: '', floor: null, gate: false }, seenPrice: price }
    return (await customer(new Request(SITE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }))).json() as Promise<Reply>
  }
  const both = await Promise.all([book(), act(cookie, { action: 'add', key: newCode(), kind: 'block', opening: wed10.id, name: '', phone: '' })])
  expect(both.map((r) => r.problem ?? 'saved').sort()).toEqual(['saved', 'taken'])
  expect((await read(pool)).jobs).toHaveLength(1)
})

it('finishes a visit, follows up and moves visits after a storm', async () => {
  const today = slot(TUE, 8)
  await start({ published: [today, wed10], jobs: [booked('ana', today), booked('luis', wed10)] })
  const cookie = await enter()
  expect((await act(cookie, { action: 'finish', id: 'luis', outcome: 'completed' })).problem).toBe('not-allowed')
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'finish', id: 'ana', outcome: 'completed' })
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'quote', id: 'ana', quote: 'sent' })
  await act(cookie, { action: 'sent', id: 'ana', message: 'followup' })
  expect(await saved('ana')).toMatchObject({ status: 'completed', quote: 'sent', quoteAt: now, sent: ['followup'], history: [{}, {}] })
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'outage', ids: ['luis', 'ana', 'nobody'] })
  expect(await saved('luis')).toMatchObject({ status: 'followup', slots: [], priority: true, history: [{}] })
})

it('edits only what was sent, and keeps the pin the customer added', async () => {
  await start({ jobs: [job('ana', { slots: [wed10], pin: 'https://maps.apple.com/x', price: { type: null, amount: null, units: 1, ivu: null, credited: false, covers: { es: '', en: '' } } })] })
  const cookie = await enter()
  await act(cookie, { action: 'edit', id: 'ana', fields: { note: 'Perro bravo', status: 'confirmed', price: null } })
  expect(await saved('ana')).toMatchObject({ note: 'Perro bravo', pin: 'https://maps.apple.com/x', status: 'requested', price: { amount: null } })
  expect((await act(cookie, { action: 'edit', id: 'ana', fields: { service: 'repair' } })).problem).toBe('not-allowed')
  expect((await act(cookie, { action: 'edit', id: 'ana', fields: { pin: 'https://evil.example' } })).problem).toBe('missing')
})

it('a week stays private until published, and keeps booked times', async () => {
  await start({ closed: ['2027-02-10'], jobs: [booked('ana', wed10)] })
  const cookie = await enter()
  const visible = async () => (JSON.parse(await (await createApi(pool, quiet, () => now)(new Request(SITE))).text()) as Reply).state.published.map((s) => s.date)
  const before = await visible()
  // Next week copies this one, without the closed Wednesday.
  const copied = await act(cookie, { action: 'copy', week: NEXT })
  expect(copied.state.drafts[NEXT].map((s) => s.date)).toEqual(['2027-02-11'])
  await act(cookie, { action: 'draft', week: WEEK })
  const friday = { ...slot('2027-02-05', 9), id: 'nuevo' }
  await act(cookie, { action: 'day', week: WEEK, date: '2027-02-05', slots: [friday] })
  // Starting a draft again does not erase the one in progress.
  expect((await act(cookie, { action: 'draft', week: WEEK })).state.drafts[WEEK]).toHaveLength(4)
  expect(await visible()).toEqual(before)
  // The preview left Wednesday out, but Ana's visit is there.
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'publish', week: WEEK, slots: [friday] })
  expect((await read(pool)).published.map((s) => s.id).sort()).toEqual([wed10.id, 'nuevo'].sort())
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'discard', week: NEXT })
  expect((await read(pool)).drafts).toEqual({})
  expect((await act(cookie, { action: 'day', week: NEXT, date: NEXT, slots: [] })).problem).toBe('not-allowed')
})

it('the owner’s price reaches customers, and old requests keep theirs', async () => {
  await start({ jobs: [job('ana', { slots: [wed10], price: { type: null, amount: null, units: 1, ivu: null, credited: false, covers: { es: '', en: '' } } })] })
  const cookie = await enter()
  const [service] = (await read(pool)).settings.services
  const priced: Service = { ...service, priceType: 'fixed', amount: 12.34, ivu: 'added' }
  for (let i = 0; i < 2; i++) await act(cookie, { action: 'service', service: priced, lang: 'es' })
  const seen = ((await (await createApi(pool, quiet, () => now)(new Request(SITE))).json()) as Reply).state.settings
  expect(seen.services[0]).toMatchObject({ priceType: 'fixed', amount: 12.34 })
  expect(seen.priceLog).toEqual([])
  expect((await read(pool)).settings.priceLog).toHaveLength(1)
  expect((await saved('ana')).price).toMatchObject({ amount: null })
  await act(cookie, { action: 'service', service: { ...priced, id: 'nuevo', name: { es: 'Otro', en: 'Other' } }, lang: 'es' })
  expect((await read(pool)).settings.services.at(-1)!.id).toBe('nuevo')
})

it('deletes a service, and a job that used it keeps its name', async () => {
  await start({ jobs: [job('ana', { service: 'clean', slots: [wed10] })] })
  const cookie = await enter()
  const site = async () => ((await (await createApi(pool, quiet, () => now)(new Request(SITE))).json()) as Reply).state.settings.services
  for (let i = 0; i < 2; i++) for (const service of ['clean', 'repair']) expect((await act(cookie, { action: 'removeService', service })).problem).toBeUndefined()
  const { services } = (await read(pool)).settings
  expect(services.map((s) => [s.id, s.on, s.removed])).toEqual([['install', true, false], ['replace', true, false], ['clean', false, true]])
  expect((await site()).map((s) => s.id)).toEqual(['install', 'replace'])
  expect(await saved('ana')).toMatchObject({ service: 'clean', status: 'requested' })
  // A phone that still shows it cannot bring it back.
  expect((await act(cookie, { action: 'service', service: { ...services[2], on: true }, lang: 'es' })).problem).toBe('not-allowed')
  expect((await act(cookie, { action: 'edit', id: 'ana', fields: { service: 'clean' } })).problem).toBe('not-allowed')
})

it('business changes keep services, and prices', async () => {
  const cookie = await enter()
  const { settings } = await read(pool)
  const { license, urgentHours, replyBefore, replyBy, replyNextDay } = settings
  const business = { phone: '+17875550100', license, urgentHours, replyBefore, replyBy, replyNextDay, travel: 45, keepMonths: 24, assistant: false }
  await act(cookie, { action: 'business', business })
  expect((await read(pool)).settings).toMatchObject({ phone: '+17875550100', travel: 45, services: settings.services, workDays: settings.workDays })
  expect((await act(cookie, { action: 'business', business })).problem).toBeUndefined()
})

it('the assistant is off until the owner turns it on, and only the owner can', async () => {
  const cookie = await enter()
  const { phone, license, urgentHours, replyBefore, replyBy, replyNextDay, travel, keepMonths, assistant } = (await read(pool)).settings
  expect(assistant).toBe(false)
  const business = { phone, license, urgentHours, replyBefore, replyBy, replyNextDay, travel, keepMonths }
  for (const value of [undefined, null, 'true', 1]) expect((await raw(cookie, { action: 'business', business: { ...business, assistant: value } })).status).toBe(400)
  expect((await raw('', { action: 'business', business: { ...business, assistant: true } })).status).toBe(401)
  expect((await read(pool)).settings.assistant).toBe(false)
  await act(cookie, { action: 'business', business: { ...business, assistant: true } })
  expect((await read(pool)).settings.assistant).toBe(true)
  await act(cookie, { action: 'business', business: { ...business, assistant: false } })
  expect((await read(pool)).settings.assistant).toBe(false)
})

it('refuses anything unexpected and saves nothing', async () => {
  const cookie = await enter()
  const before = await read(pool)
  const [service] = before.settings.services
  const day = { action: 'day', week: WEEK, date: WED, slots: [wed10] }
  const bad: unknown[] = [
    null, {}, { action: 'submit' }, { action: 'confirm', id: '' }, { action: 'finish', id: 'a', outcome: 'confirmed' }, { action: 'quote', id: 'a', quote: 'x' },
    { action: 'copy', week: WED }, { action: 'copy', week: '2027-02-31' }, { ...day, date: NEXT }, { ...day, slots: [thu10] }, { ...day, slots: [{ ...wed10, end: 600 }] }, { ...day, slots: [wed10, wed10] }, { ...day, slots: [wed10, { ...wed10, id: 'otro' }] },
    { action: 'service', lang: 'es', service: { ...service, priceType: 'fixed', amount: 0, ivu: 'added' } }, { action: 'service', lang: 'es', service: { ...service, priceType: 'fixed', amount: 5, ivu: 'none' } }, { action: 'service', lang: 'es', service: { ...service, priceType: 'free', amount: 5, ivu: 'added' } }, { action: 'service', lang: 'es', service: { ...service, minutes: 1 } }, { action: 'service', lang: 'es', service: { ...service, name: { es: ' ', en: '' } } },
    { action: 'business', business: { ...before.settings, phone: '123' } }, { action: 'removeService', service: '' }, { action: 'outage', ids: 'all' }, { action: 'edit', id: 'ana', fields: { town: 'nowhere' } }, { action: 'add', key: 'x', kind: 'visit', opening: wed10.id, name: 'a', phone: '' },
  ]
  for (const body of bad) expect([body, (await raw(cookie, body)).status]).toEqual([body, 400])
  expect((await act(cookie, { action: 'confirm', id: 'nobody', opening: '' })).problem).toBe('not-allowed')
  expect(await read(pool)).toEqual(before)
})

it('sends the email with Resend, and a live site never writes a link to its log', async () => {
  const env = { SITE_URL: SITE, AUTH_SECRET: newCode(40), OWNER_EMAIL: `${OWNER}, otra@example.com` }
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const send = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('{}'))
  const ask = (more: Record<string, string>) => siteAuth(pool, { ...env, ...more }).handler(new Request(`${SITE}/api/auth/sign-in/magic-link`, { method: 'POST', headers: { origin: SITE, 'x-real-ip': `10.1.0.${++caller % 250}`, 'content-type': 'application/json' }, body: JSON.stringify({ email: 'otra@example.com' }) }))
  expect((await ask({ VERCEL_ENV: 'production' })).status).toBe(500)
  expect(log).not.toHaveBeenCalled()
  expect((await ask({ VERCEL_ENV: 'production', RESEND_API_KEY: 'k', EMAIL_FROM: 'a@example.com' })).status).toBe(200)
  expect(JSON.parse(send.mock.calls[0][1]!.body as string)).toMatchObject({ to: ['otra@example.com'], from: 'a@example.com', text: expect.stringContaining(`${SITE}/#entrar-`) })
  expect(log).not.toHaveBeenCalled()
  for (const m of [log, error, send]) m.mockRestore()
  expect(() => siteAuth(pool, { SITE_URL: SITE })).toThrow('missing')
})

it('restores the address that Vercel rewrites', () => {
  const of = (url: string) => originalAddress(new Request(url)).url
  expect(of(`${SITE}/api/auth?path=magic-link/verify&token=a`)).toBe(`${SITE}/api/auth/magic-link/verify?token=a`)
  expect(of(`${SITE}/api/auth/get-session`)).toBe(`${SITE}/api/auth/get-session`)
})

it('erases a customer only after the visit is closed, with photos, link and history', async () => {
  const cookie = await enter()
  const full = { landmark: 'Casa azul', note: 'Perro bravo', pin: 'https://maps.apple.com/x', gate: true }
  await start({ jobs: [{ ...booked('ana', wed10), ...full }, { ...job('luis', { status: 'completed', slots: [thu10], quote: 'won', price: { type: null, amount: null, units: 1, ivu: null, credited: false, covers: { es: '', en: '' } } }), ...full }] })
  const { code } = await saved('luis')
  const [photo, data] = [newCode(24), Buffer.from('photo')]
  await pool.query('insert into photos (id, job, size, data, created_at) values ($1, $2, $3, $4, $5)', [photo, 'luis', data.length, data, new Date(now)])
  expect((await act(cookie, { action: 'erase', id: 'ana' })).problem).toBe('not-allowed')
  expect((await saved('ana')).name).toBe('ana Demo')
  expect((await raw('', { action: 'erase', id: 'luis' })).status).toBe(401)
  await act(cookie, { action: 'erase', id: 'luis' })
  expect((await act(cookie, { action: 'erase', id: 'luis' })).problem).toBeUndefined()
  const left = await saved('luis')
  expect(left).toMatchObject({ name: '', phone: '', address: '', landmark: '', note: '', pin: '', gate: false, photos: [], quote: 'won', service: 'install', status: 'completed' })
  expect([left.slots[0].id, left.history.length, left.code === code]).toEqual([thu10.id, 1, false])
  expect((await pool.query('select 1 from photos')).rowCount).toBe(0)
  expect((await act(cookie, { action: 'edit', id: 'luis', fields: { name: 'Otro' } })).problem).toBe('not-allowed')
})

it('choosing how long to keep details erases the older ones at once', async () => {
  const cookie = await enter()
  const old = now - 200 * 86400_000
  await start({ jobs: [booked('ana', wed10), { ...job('luis', { status: 'completed', slots: [] }), createdAt: old }] })
  const { phone, license, urgentHours, replyBefore, replyBy, replyNextDay, travel } = (await read(pool)).settings
  const business = { phone, license, urgentHours, replyBefore, replyBy, replyNextDay, travel, assistant: false }
  await get(cookie)
  expect((await saved('luis')).name).toBe('luis Demo')
  for (const keepMonths of [undefined, 0, 1, '6']) expect((await raw(cookie, { action: 'business', business: { ...business, keepMonths } })).status).toBe(400)
  await act(cookie, { action: 'business', business: { ...business, keepMonths: 12 } })
  expect((await saved('luis')).name).toBe('luis Demo')
  await act(cookie, { action: 'business', business: { ...business, keepMonths: 6 } })
  expect([(await saved('luis')).name, (await saved('ana')).name]).toEqual(['', 'ana Demo'])
})

// Amounts below are made up to test the sums.
const work = { lines: [{ what: 'Trabajo', qty: 2, price: 50.25, taxed: true }], ivu: 'added', taxRate: 10, credit: 0, days: 15, payWith: 'Demo', note: '' }
const billing = { taxRate: 10, merchant: 'M-1', days: 15, firstNumber: 5, howToPay: 'Demo', address: '' }

it('bills a finished job, records payments and keeps every number', async () => {
  await start({ jobs: [{ ...booked('ana', wed10), status: 'completed' }] })
  const cookie = await enter()
  const invoices = async () => (await read(pool)).invoices
  const [a, b, c] = [newCode(), newCode(), newCode()]
  const save = (invoice: string, body: object = work) => act(cookie, { action: 'saveInvoice', invoice, job: 'ana', customer: null, body })
  await act(cookie, { action: 'billing', billing })
  await save(a, { ...work, lines: [] })
  expect((await act(cookie, { action: 'issueInvoice', invoice: a, total: 0 })).problem).toBe('missing')
  await save(a)
  expect((await act(cookie, { action: 'issueInvoice', invoice: a, total: 100.5 })).problem).toBe('price-changed')
  await save(b)
  // Two phones issue at the same moment, one of them twice.
  await Promise.all([a, b, a].map((invoice) => act(cookie, { action: 'issueInvoice', invoice, total: 110.55 })))
  expect((await invoices()).map((i) => i.number).sort()).toEqual([5, 6])

  const pay = (id: string, amount: number) => act(cookie, { action: 'pay', invoice: a, payment: { id, on: TUE, amount, method: 'ath' } })
  const p = newCode()
  await Promise.all([pay(p, 60), pay(p, 60)])
  expect((await pay(newCode(), 60)).problem).toBe('amount')
  expect((await invoices())[0].payments).toEqual([{ id: p, on: TUE, amount: 60, method: 'ath' }])
  expect((await act(cookie, { action: 'erase', id: 'ana' })).problem).toBe('not-allowed')
  expect((await act(cookie, { action: 'voidInvoice', invoice: a })).problem).toBe('not-allowed')
  await act(cookie, { action: 'unpay', invoice: a, payment: p })
  await act(cookie, { action: 'voidInvoice', invoice: a })
  await act(cookie, { action: 'voidInvoice', invoice: b })
  await save(c)
  await act(cookie, { action: 'erase', id: 'ana' })
  expect(await invoices()).toMatchObject([a, b].map((id) => ({ id, status: 'void', to: { name: '', address: '' } })))
})

it('bills work without a visit, once', async () => {
  const cookie = await enter()
  const body = { action: 'saveInvoice', invoice: newCode(), job: newCode(), customer: { name: 'Rosa Demo', phone: '787-555-0188', address: 'Calle Prueba 9' }, body: work }
  await Promise.all([act(cookie, body), act(cookie, body)])
  const state = await read(pool)
  expect(state.jobs).toMatchObject([{ name: 'Rosa Demo', status: 'completed', phone: '+17875550188' }])
  expect(state.invoices).toHaveLength(1)
})

it('refuses broken invoice data', async () => {
  const cookie = await enter()
  const invoice = newCode()
  const line = work.lines[0]
  const payment = { id: newCode(), on: TUE, amount: 5, method: 'cash' }
  const bad = [
    ...[{ qty: 0 }, { qty: -1 }, { price: -5 }, { price: 1.005 }, { price: '5' }, { what: 'x'.repeat(201) }, { taxed: 1 }].map((l) => ({ action: 'saveInvoice', invoice, job: 'ana', customer: null, body: { ...work, lines: [{ ...line, ...l }] } })),
    ...[{ ivu: 'maybe' }, { ivu: null }, { taxRate: 0 }, { taxRate: '10' }, { payWith: 'x'.repeat(201) }, { credit: -1 }, { days: 1.5 }, { days: 400 }, { lines: Array(31).fill(line) }].map((b) => ({ action: 'saveInvoice', invoice, job: 'ana', customer: null, body: { ...work, ...b } })),
    ...[{ taxRate: 0 }, { taxRate: 100 }, { taxRate: '10' }, { firstNumber: 0 }, { days: -1 }].map((b) => ({ action: 'billing', billing: { ...billing, ...b } })),
    ...[{ amount: 0 }, { amount: 1.001 }, { on: '2027-02-30' }, { method: 'gold' }, { id: 'x' }].map((p) => ({ action: 'pay', invoice, payment: { ...payment, ...p } })),
    { action: 'issueInvoice', invoice, total: NaN }, { action: 'voidInvoice', invoice: 'short' }, { action: 'reminded', invoices: 'all' },
  ]
  for (const body of bad) expect([body, (await raw(cookie, body)).status]).toEqual([body, 400])
  expect((await act(cookie, { action: 'issueInvoice', invoice, total: 5 })).problem).toBe('not-allowed')
})
