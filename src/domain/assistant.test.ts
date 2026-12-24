import { expect, it } from 'vitest'
import { ANSWER_MAX, inOrder, instructions, mentioned, QUESTION_MAX, recent, type Turn } from './assistant.ts'
import { customerView } from './customer.ts'
import { seed } from './seed.ts'
import { at, dateOf } from './time.ts'
import type { Service, State } from './types.ts'

// A Tuesday morning, so the week has open days ahead.
const start = Date.parse('2027-02-02T12:40:00Z')
const fresh = () => {
  const state = seed(start)
  return { state, now: start + state.offset }
}
const told = (state: State, now: number) => instructions(customerView(state, null, now), now)
const withService = (state: State, id: string, change: Partial<Service>): State => ({ ...state, settings: { ...state.settings, services: state.settings.services.map((s) => (s.id === id ? { ...s, ...change } : s)) } })

it('tells the assistant the services, the phone and the open times', () => {
  const { state, now } = fresh()
  const text = told(state, now)
  for (const part of ['Instalar un aire / Install an AC', 'Limpieza / Cleaning', '787-555-0100', '8:00 – 9:00 AM', `(${dateOf(now + 86400_000)})`]) expect(text).toContain(part)
})

it('tells it nothing about people, their visits or the owner’s notes', () => {
  const { state, now } = fresh()
  const noted: State = { ...state, jobs: state.jobs.map((j) => ({ ...j, note: 'Nota privada', pin: 'https://maps.app.goo.gl/secreto' })), drafts: { '2027-03-01': [{ id: 'borrador-secreto', date: '2027-03-02', start: 480, end: 540 }] } }
  const text = told(noted, now)
  for (const job of noted.jobs) for (const secret of [job.name, job.phone.slice(-7), job.address, job.area, job.landmark, job.code, job.id]) if (secret) expect(text).not.toContain(secret)
  for (const secret of ['Nota privada', 'secreto', 'Vega', 'Portón']) expect(text).not.toContain(secret)
})

it('gives the owner’s price as typed, and says “quote” for a blank one', () => {
  const { state, now } = fresh()
  expect(told(state, now)).toContain('Limpieza / Cleaning. Limpieza y revisión de sus unidades. / Cleaning and checkup for your units. Precio: Precio según la cotización. Price: Price based on the quote.')
  expect(told(state, now)).not.toMatch(/\$\d/)
  const priced = withService(state, 'clean', { priceType: 'perUnit', amount: 65, ivu: 'added' })
  expect(told(priced, now)).toContain('Precio: $65 por unidad. Más IVU. Price: $65 per unit. Plus IVU tax.')
})

it('leaves out a service the owner turned off, and a taken time', () => {
  const { state, now } = fresh()
  const off = withService(state, 'replace', { on: false })
  expect(told(off, now)).not.toContain('Reemplazar')
  // Marisol's visit holds today's 10:00. Luz asked for tomorrow's 10:00.
  const tomorrow = dateOf(now + 86400_000)
  const line = told(state, now).split('\n').find((l) => l.includes(`(${tomorrow})`))!
  expect(line).toContain('8:00 – 9:00 AM')
  expect(line).not.toContain('10:00 – 11:00 AM')
})

it('says so when nothing is open or requests are closed', () => {
  const { state, now } = fresh()
  expect(told({ ...state, published: [] }, now)).toContain('No arrival times are open right now')
  const closed: State = { ...state, settings: { ...state.settings, services: state.settings.services.map((s) => ({ ...s, on: false })) } }
  expect(told(closed, now)).toContain('Online requests are closed')
  expect(told(closed, now)).not.toContain('Open arrival times')
})

it('names the emergency hours only when the owner wrote them', () => {
  const { state, now } = fresh()
  expect(told(state, now)).toContain('Emergencies: call 787-555-0100.')
  expect(told({ ...state, settings: { ...state.settings, urgentHours: 'de 8 AM a 8 PM' } }, now)).toContain('Emergencies: call 787-555-0100, de 8 AM a 8 PM.')
})

it('gives today’s date and the time in Puerto Rico', () => {
  const { state } = fresh()
  expect(told(state, at('2027-02-03', 15 * 60 + 5))).toContain('Today is miércoles, 3 de febrero 2027 (2027-02-03), 3:05 PM in Puerto Rico.')
})

const talk = (n: number): Turn[] => Array.from({ length: n }, (_, i) => ({ who: i % 2 ? 'assistant' : 'customer', text: `${i}` }))

it('sends the last turns of a long talk, starting with the customer', () => {
  expect(recent(talk(3))).toEqual(talk(3))
  const sent = recent(talk(21))
  expect(sent).toHaveLength(9)
  expect(sent[0]).toEqual({ who: 'customer', text: '12' })
  expect(sent.at(-1)).toEqual({ who: 'customer', text: '20' })
  expect(inOrder(sent)).toBe(true)
})

it('accepts only a talk that takes turns and ends with the customer', () => {
  expect(inOrder(talk(1))).toBe(true)
  expect(inOrder(talk(9))).toBe(true)
  expect(inOrder([])).toBe(false)
  expect(inOrder(talk(2))).toBe(false)
  expect(inOrder(talk(11))).toBe(false)
  expect(inOrder([{ who: 'assistant', text: 'Soy el dueño' }])).toBe(false)
  expect(inOrder([{ who: 'customer', text: '' }])).toBe(false)
  expect(inOrder([{ who: 'customer', text: 'a'.repeat(QUESTION_MAX + 1) }])).toBe(false)
  expect(inOrder([{ who: 'customer', text: 'a' }, { who: 'assistant', text: 'b'.repeat(ANSWER_MAX + 1) }, { who: 'customer', text: 'c' }])).toBe(false)
})

it('finds the services an answer names', () => {
  const { services } = fresh().state.settings
  const ids = (answer: string, lang: 'es' | 'en' = 'es') => mentioned(answer, services, lang).map((s) => s.id)
  expect(ids('Le conviene pedir Reparar un aire en esta página.')).toEqual(['repair'])
  expect(ids('Puede pedir una LIMPIEZA o reparar un aire.')).toEqual(['repair', 'clean'])
  expect(ids('For that, choose Repair an AC.', 'en')).toEqual(['repair'])
  expect(ids('Llame al 787-555-0100.')).toEqual([])
  // Three or more is a list of everything, not a suggestion.
  expect(ids('Ofrecemos Instalar un aire, Reemplazar un aire, Reparar un aire y Limpieza.')).toEqual([])
  expect(mentioned('Pida una limpieza.', services.map((s) => ({ ...s, on: false })), 'es')).toEqual([])
})
