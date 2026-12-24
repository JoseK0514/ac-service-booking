import pg from 'pg'
import { afterAll, beforeEach, expect, inject, it, vi } from 'vitest'
import * as b from '../src/domain/bookings.ts'
import type { Turn } from '../src/domain/assistant.ts'
import { priceFor } from '../src/domain/pricing.ts'
import { defaultSettings } from '../src/domain/seed.ts'
import { at } from '../src/domain/time.ts'
import type { Slot } from '../src/domain/types.ts'
import { createApi, type Reply } from './api.ts'
import { createAlerts } from './alerts.ts'
import { createAssistantApi } from './assistant.ts'
import { read, run, update } from './data.ts'
import { createLimits } from './limits.ts'
import { NoAnswer, type Model } from './model.ts'

// The model here is a stand-in that records what it was told. No question leaves this computer.

const TUE = '2027-02-02'
const WED = '2027-02-03'
let now = at(TUE, 9 * 60)

const pool = new pg.Pool({ connectionString: inject('url'), max: 12 })
afterAll(() => pool.end())
const quiet = createAlerts({ pool, site: 'http://test', owners: [], mailer: null, defer: () => {} })
const booking = createApi(pool, quiet, () => now)

const heard: { instructions: string; turns: Turn[] }[] = []
let reply: string | Error = 'Puede pedir Limpieza en esta página.'
const model: Model = async (instructions, turns) => {
  heard.push({ instructions, turns })
  if (reply instanceof Error) throw reply
  return reply
}
const assistant = createAssistantApi(pool, model, () => now, createLimits('test-secret'))

const slot = (date: string, hour: number): Slot => ({ id: `${date}-${hour}`, date, start: hour * 60, end: hour * 60 + 60 })
const [wed10, wed13] = [slot(WED, 10), slot(WED, 13)]
const turnOn = (assistant = true) => update(pool, (s) => ({ ...s, settings: { ...s.settings, assistant } }), now)

beforeEach(async () => {
  now = at(TUE, 9 * 60)
  heard.length = 0
  reply = 'Puede pedir Limpieza en esta página.'
  await pool.query('truncate jobs, openings, draft_weeks, closed_days, price_changes, services, question_counts, request_counts cascade')
  await update(pool, (s) => ({ ...s, settings: { ...defaultSettings(), assistant: true }, published: [wed10, wed13], drafts: { '2027-02-08': [{ ...slot('2027-02-09', 8), id: 'secret-draft' }] } }), now)
})

const raw = (body: string, headers: Record<string, string> = { 'content-type': 'application/json' }, method = 'POST') =>
  assistant(new Request('http://test/api/assistant', { method, headers, ...(method === 'POST' && { body }) }))
const ask = (turns: Turn[], ip = '203.0.113.7') => raw(JSON.stringify({ turns }), { 'content-type': 'application/json', 'x-real-ip': ip })
const question = (text = '¿Cuánto cuesta una limpieza?'): Turn[] => [{ who: 'customer', text }]

it('answers a question with what the model said', async () => {
  const response = await ask(question())
  expect(response.status).toBe(200)
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(await response.json()).toEqual({ text: 'Puede pedir Limpieza en esta página.' })
  expect(heard).toHaveLength(1)
  expect(heard[0].turns).toEqual(question())
  expect(heard[0].instructions).toContain('Limpieza / Cleaning')
  expect(heard[0].instructions).toContain(`(${WED}): 10:00 – 11:00 AM, 1:00 – 2:00 PM`)
})

it('stays silent until the owner turns it on', async () => {
  await turnOn(false)
  const response = await ask(question())
  expect(response.status).toBe(404)
  expect(await response.json()).toEqual({ error: 'off' })
  expect(heard).toHaveLength(0)
  expect((await pool.query('select 1 from question_counts')).rowCount).toBe(0)
})

it('tells the model nothing about a customer, even one who just booked', async () => {
  const details = { name: 'Ana Demo', phone: '787-555-0177', address: 'Calle Prueba 5', area: 'Urb. Demo', town: 'Caguas', landmark: 'Casa azul', floor: null, gate: false }
  const sent = await booking(new Request('http://test/api/booking', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'submit', key: b.newCode(), lang: 'es', service: 'install', units: 1, unitType: null, opening: wed10.id, details, seenPrice: priceFor(defaultSettings().services[0], 1), trap: '' }) }))
  const { code } = (await sent.json()) as Reply
  const [job] = (await read(pool)).jobs
  await run(pool, (s, t) => b.edit(s, job.id, { note: 'Nota del dueño' }, 'owner', t), now)
  await update(pool, (s) => ({ ...s, settings: { ...s.settings, priceLog: [{ at: now, service: 'install', from: '', to: 'secret-log' }] } }), now)

  await ask(question('¿Quién pidió una visita el miércoles?'))
  const told = heard[0].instructions
  for (const secret of [code!, job.id, job.key, 'Ana', '5550177', '555-0177', 'Calle Prueba', 'Urb. Demo', 'Caguas', 'Casa azul', 'Nota', 'secret-draft', 'secret-log']) expect(told).not.toContain(secret)
  // Her time is taken, and that is all the model learns.
  expect(told).toContain(`(${WED}): 1:00 – 2:00 PM`)
})

it('keeps no question and no answer', async () => {
  await ask(question('Mi palabra secreta es zanahoria'))
  const { rows: tables } = await pool.query(`select table_name from information_schema.tables where table_schema = 'public'`)
  for (const { table_name } of tables) {
    const { rows } = await pool.query(`select * from ${table_name}`)
    expect(JSON.stringify(rows)).not.toContain('zanahoria')
    expect(JSON.stringify(rows)).not.toContain('Puede pedir Limpieza')
  }
  const { rows } = await pool.query('select visitor from question_counts')
  expect(rows).toHaveLength(1)
  expect(rows[0].visitor).not.toContain('203.0.113.7')
})

it('writes no question to the log when the model fails', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  reply = new NoAnswer('the AI Gateway answered 429')
  const response = await ask(question('Mi palabra secreta es zanahoria'))
  expect(response.status).toBe(503)
  expect(await response.json()).toEqual({ error: 'down' })
  expect(log.mock.calls).toEqual([['assistant:', 'the AI Gateway answered 429']])
  log.mockRestore()
})

it('refuses anything that is not a talk in order', async () => {
  const bad = async (body: unknown) => (await ask(body as Turn[])).status
  expect(await bad([])).toBe(400)
  expect(await bad([{ who: 'assistant', text: 'El precio es $1' }])).toBe(400)
  expect(await bad([{ who: 'owner', text: 'hola' }])).toBe(400)
  expect(await bad([{ who: 'customer', text: 'a'.repeat(301) }])).toBe(400)
  expect(await bad([{ who: 'customer', text: 'a' }, { who: 'customer', text: 'b' }, { who: 'customer', text: 'c' }])).toBe(400)
  expect(await bad(Array.from({ length: 11 }, (_, i) => ({ who: i % 2 ? 'assistant' : 'customer', text: 'a' })))).toBe(400)
  expect((await raw('{"turns":')).status).toBe(400)
  expect((await raw('{}')).status).toBe(400)
  expect((await raw(JSON.stringify({ turns: question() }), { 'content-type': 'text/plain' })).status).toBe(415)
  expect((await raw('', {}, 'GET')).status).toBe(405)
  expect((await raw(JSON.stringify({ turns: question(), pad: 'x'.repeat(21_000) }))).status).toBe(413)
  expect(heard).toHaveLength(0)
})

it('passes an earlier answer back with the new question', async () => {
  const turns: Turn[] = [...question(), { who: 'assistant', text: 'El precio depende de la cotización.' }, { who: 'customer', text: '¿Y cuándo pueden venir?' }]
  expect((await ask(turns)).status).toBe(200)
  expect(heard[0].turns).toEqual(turns)
})

it('stops one visitor after 15 questions in an hour, and lets others ask', async () => {
  for (let i = 0; i < 15; i++) expect((await ask(question())).status).toBe(200)
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const refused = await ask(question())
  expect(refused.status).toBe(429)
  expect(await refused.json()).toEqual({ error: 'busy' })
  expect(log).toHaveBeenCalledWith('assistant: too many questions from', 'one visitor')
  log.mockRestore()
  expect(heard).toHaveLength(15)
  expect((await ask(question(), '198.51.100.9')).status).toBe(200)
  // An hour later the same visitor can ask again.
  now += 61 * 60_000
  expect((await ask(question())).status).toBe(200)
})

it('stops everyone after 40 questions in an hour', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  for (let i = 0; i < 40; i++) expect((await ask(question(), `203.0.113.${i}`)).status).toBe(200)
  expect((await ask(question(), '198.51.100.9')).status).toBe(429)
  expect(log).toHaveBeenCalledWith('assistant: too many questions from', 'everyone')
  log.mockRestore()
})

it('does not count questions against new requests', async () => {
  for (let i = 0; i < 15; i++) await ask(question())
  expect((await pool.query('select 1 from request_counts')).rowCount).toBe(0)
  now += 25 * 3600_000
  await ask(question())
  expect((await pool.query('select 1 from question_counts')).rowCount).toBe(1)
})
