import { beforeEach, describe, expect, it } from 'vitest'
import * as b from './bookings.ts'
import { normalizePhone, normalizePin, typePhone } from './contact.ts'
import { priceFor, priceText, samePrice } from './pricing.ts'
import { heldBy, offerDeadline, options, replyDeadline, slotsNeeded } from './schedule.ts'
import { defaultSettings } from './seed.ts'
import { at, range } from './time.ts'
import type { Slot, State } from './types.ts'

// Any positive number. It tests the math and is not a price for a service.
const ANY = 7
const TUE = '2027-02-02'
const WED = '2027-02-03'
const THU = '2027-02-04'
const now = at(TUE, 9 * 60)

let n = 0
const slot = (date: string, hour: number): Slot => ({ id: `s${++n}`, date, start: hour * 60, end: hour * 60 + 60 })
const day = (date: string) => [8, 10, 13, 15].map((h) => slot(date, h))

let state: State
let wed: Slot[]
let thu: Slot[]
beforeEach(() => {
  wed = day(WED)
  thu = day(THU)
  state = { offset: 0, settings: defaultSettings(), published: [...wed, ...thu], drafts: {}, closed: [], jobs: [], invoices: [] }
})

const form = (slots: Slot[], extra: Partial<b.Submission> = {}): b.Submission => {
  const units = extra.units ?? 1
  const service = extra.service ?? 'install'
  return { key: b.newCode(), service, units, unitType: null, slots, name: 'Ana Demo', phone: `787-555-0${100 + ++n}`, address: 'Calle 1', area: '', town: 'Caguas', landmark: '', floor: null, gate: false, seenPrice: priceFor(state.settings.services.find((s) => s.id === service)!, units), ...extra }
}
const must = (r: b.Result) => {
  if (!r.ok) throw new Error(r.problem)
  state = r.state
  return r.job
}
const problem = (r: b.Result) => (r.ok ? null : r.problem)
const get = (id: string) => state.jobs.find((j) => j.id === id)!

describe('prices', () => {
  const service = () => state.settings.services[0]
  it('ships with no price on any service', () => {
    for (const s of defaultSettings().services) expect([s.priceType, s.amount]).toEqual([null, null])
  })
  it('never shows zero or free for a blank price', () => {
    for (const [priceType, amount] of [[null, null], ['fixed', null], ['fixed', 0], ['perUnit', null]] as const) {
      const text = priceText(priceFor({ ...service(), priceType, amount }, 1), 'es')
      expect(text.main).toBe('Le confirmamos el costo antes de la visita.')
      expect(JSON.stringify(text)).not.toMatch(/Gratis|\$/)
    }
  })
  it('shows free only when the owner picks it', () => expect(priceText(priceFor({ ...service(), priceType: 'free' }, 1), 'es').main).toBe('Gratis'))
  it('multiplies by unit', () => {
    const s = { ...service(), priceType: 'perUnit' as const, amount: ANY }
    expect(priceText(priceFor(s, 3), 'en').notes[0]).toContain(`$${ANY * 3}`)
  })
  it('compares prices by value, whatever order the fields come in', () => {
    const price = priceFor(service(), 1)
    expect(samePrice(price, { ...Object.fromEntries(Object.entries(price).reverse()), covers: { en: '', es: '' } } as typeof price)).toBe(true)
    for (const change of [{ type: 'free' }, { amount: ANY }, { units: 2 }, { ivu: 'added' }, { credited: true }, { covers: { es: 'x', en: '' } }]) expect(samePrice(price, { ...price, ...change } as typeof price)).toBe(false)
  })
  it('asks again when the price changes during booking, and keeps old requests as they were', () => {
    const before = must(b.submit(state, form([wed[1]]), now))
    const old = form([thu[1]])
    state.settings.services[0] = { ...service(), priceType: 'fixed', amount: ANY }
    expect(problem(b.submit(state, old, now))).toBe('price-changed')
    expect(get(before.id).price!.amount).toBeNull()
    expect(must(b.submit(state, form([thu[1]]), now)).price!.amount).toBe(ANY)
  })
})

describe('windows', () => {
  it('reserves enough windows in a row', () => {
    const s = state.settings
    expect(slotsNeeded(wed, wed[0], 60, s)).toHaveLength(1)
    expect(slotsNeeded(wed, wed[0], 90, s)).toHaveLength(1)
    expect(slotsNeeded(wed, wed[0], 91, s)).toHaveLength(2)
    expect(slotsNeeded(wed, wed[1], 150, s)).toHaveLength(1)
    // The last opening of the day has nothing after it to reserve.
    expect(slotsNeeded(wed, wed[3], 300, s)).toHaveLength(1)
  })
  it('hides times before the reply deadline and past the booking range', () => {
    const search = { minutes: 60 }
    expect(options(state, { ...search, now })[0].date).toBe(WED)
    // Asked after 4 PM: the owner replies by noon Wednesday, so Wednesday morning is off.
    expect(options(state, { ...search, now: at(TUE, 17 * 60) })[0].slots[0].start).toBe(13 * 60)
    expect(options(state, { ...search, now: at('2027-01-04', 540) })).toHaveLength(0)
  })
  it('offers every opening the owner publishes, early, late or on a weekend', () => {
    const [FRI, SAT] = ['2027-02-05', '2027-02-06']
    state.published = [slot(SAT, 6), slot(SAT, 19)]
    expect(options(state, { minutes: 60, now: at(FRI, 540) }).map((o) => [o.date, o.start / 60])).toEqual([[SAT, 6], [SAT, 19]])
    // A Saturday with hours is a working day, so the owner promises an answer that day.
    expect(replyDeadline(state, at(FRI, 17 * 60))).toBe(at(SAT, 12 * 60))
  })
  it('offers the same times in every town', () => {
    expect(b.submit(state, form([wed[1]], { town: '' }), now)).toMatchObject({ problem: 'missing' })
    expect(b.submit(state, form([wed[1]], { town: 'nowhere' }), now)).toMatchObject({ problem: 'missing' })
    for (const town of ['Ponce', 'San Juan']) expect(b.submit(state, form([wed[1]], { town }), now).ok).toBe(true)
  })
  it('frees nothing that a two window visit still uses', () => {
    must(b.submit(state, form([wed[0]], { service: 'clean', units: 2 }), now))
    const free = options(state, { minutes: 60, now }).filter((o) => o.free && o.date === WED)
    expect(free.map((o) => o.start / 60)).toEqual([13, 15])
  })
  it('sets the reply deadline', () => {
    expect(replyDeadline(state, now)).toBe(at(TUE, 19 * 60))
    expect(replyDeadline(state, at(TUE, 16 * 60))).toBe(at(WED, 12 * 60))
    expect(replyDeadline(state, at('2027-02-05', 17 * 60))).toBe(at('2027-02-08', 12 * 60))
  })
})

describe('requests', () => {
  it('gives the last opening to one customer', () => {
    must(b.submit(state, form([wed[1]]), now))
    expect(problem(b.submit(state, form([wed[1]]), now))).toBe('taken')
  })
  it('returns the same request after a lost response', () => {
    const f = form([wed[1]])
    const first = must(b.submit(state, f, now))
    expect(must(b.submit(state, f, now)).id).toBe(first.id)
    expect(state.jobs).toHaveLength(1)
  })
  it('limits open requests even when the phone is typed another way', () => {
    must(b.submit(state, form([wed[0]], { phone: '787-555-0199' }), now))
    must(b.submit(state, form([wed[1]], { phone: '(787) 555 0199' }), now))
    expect(problem(b.submit(state, form([wed[2]], { phone: '+1 7875550199' }), now))).toBe('too-many')
  })
  it('refuses numbers and pins that cannot be real', () => {
    for (const bad of ['000-000-0000', '123', '787-055-0100', '']) expect(normalizePhone(bad)).toBeNull()
    for (const bad of ['javascript:alert(1)', 'https://evil.example/maps', 'https://www.google.com/search', '99,999']) expect(normalizePin(bad)).toBeNull()
    expect(normalizePin('18.2341, -66.0485')).toContain('18.2341,-66.0485')
    expect(normalizePin('https://maps.app.goo.gl/abc')).toBe('https://maps.app.goo.gl/abc')
  })
  it('adds dashes to a phone while someone types it', () => {
    const typed = { '7': '7', '787': '787', '7875': '787-5', '787555': '787-555', '7875550': '787-555-0', '(787) 555-0177': '787-555-0177', '+1 787 555 0177': '787-555-0177' }
    for (const [from, to] of Object.entries(typed)) expect(typePhone(from)).toBe(to)
    // Taking the last digit away does not bring the dash back.
    expect(typePhone('787-')).toBe('787')
    for (const kept of ['+34 600 123 456 78', 'Ana', '']) expect(typePhone(kept)).toBe(kept)
  })
})

describe('late replies', () => {
  const late = at(TUE, 19 * 60 + 15)
  it('releases the time and still lets the owner confirm if it is free', () => {
    state.published = [...thu]
    const job = must(b.submit(state, form([thu[1]]), now))
    state = b.expire(state, late)
    expect(get(job.id).status).toBe('late')
    expect(heldBy(get(job.id))).toEqual([])
    expect(must(b.confirm(state, job.id, late)).status).toBe('confirmed')
  })
  it('blocks a late confirm when another customer took the time', () => {
    const job = must(b.submit(state, form([thu[1]]), now))
    must(b.submit(state, form([thu[1]]), late))
    expect(b.confirmBlock(state, get(job.id), late)).toBe('taken')
    expect(problem(b.confirm(state, job.id, late))).toBe('taken')
  })
  it('makes the owner call after 6 PM the day before', () => {
    const job = must(b.submit(state, form([wed[1]]), now))
    expect(problem(b.confirm(state, job.id, late))).toBe('expired')
  })
})

describe('suggesting another time', () => {
  it('counts four hours between 8 AM and 8 PM, capped before the visit', () => {
    const far = [slot('2027-02-10', 10)]
    expect(offerDeadline(now, far)).toBe(at(TUE, 13 * 60))
    expect(offerDeadline(at(TUE, 19 * 60), far)).toBe(at(WED, 11 * 60))
    expect(offerDeadline(at(TUE, 23 * 60), far)).toBe(at(WED, 12 * 60))
    expect(offerDeadline(at(TUE, 16 * 60), [wed[0]])).toBe(at(TUE, 18 * 60))
  })
  it('releases the old time of a pending request and confirms on acceptance', () => {
    const job = must(b.submit(state, form([wed[1]]), now))
    must(b.offer(state, job.id, [thu[1]], now))
    must(b.submit(state, form([wed[1]]), now))
    expect(problem(b.submit(state, form([thu[1]]), now))).toBe('taken')
    const done = must(b.answerOffer(state, job.id, true, now))
    expect([done.status, done.slots[0].id]).toEqual(['confirmed', thu[1].id])
  })
  it('keeps a confirmed visit until the customer accepts, and after the offer expires', () => {
    const job = must(b.submit(state, form([wed[1]]), now))
    must(b.confirm(state, job.id, now))
    must(b.offer(state, job.id, [thu[1]], now))
    expect(heldBy(get(job.id)).map((s) => s.id)).toEqual([wed[1].id, thu[1].id])
    state = b.expire(state, at(TUE, 14 * 60))
    expect([get(job.id).status, heldBy(get(job.id)).length]).toEqual(['confirmed', 1])
    expect(problem(b.answerOffer(state, job.id, true, at(TUE, 14 * 60)))).toBe('expired')
  })
})

describe('changes', () => {
  it('keeps the visit until the owner accepts a customer change', () => {
    const job = must(b.submit(state, form([wed[1]]), now))
    must(b.confirm(state, job.id, now))
    must(b.chooseTime(state, job.id, [thu[2]], now))
    expect(heldBy(get(job.id))).toHaveLength(2)
    expect(must(b.confirm(state, job.id, now)).slots[0].id).toBe(thu[2].id)
    expect(must(b.submit(state, form([wed[1]]), now)).status).toBe('requested')
  })
  it('sends same day changes and cancellations to a call', () => {
    const job = must(b.submit(state, form([wed[1]]), now))
    must(b.confirm(state, job.id, now))
    const morning = at(WED, 7 * 60)
    expect(problem(b.cancel(state, job.id, 'customer', morning))).toBe('same-day')
    expect(problem(b.chooseTime(state, job.id, [thu[1]], morning))).toBe('same-day')
  })
  it('does not reopen a canceled visit', () => {
    const job = must(b.submit(state, form([wed[1]]), now))
    must(b.cancel(state, job.id, 'customer', now))
    expect(problem(b.confirm(state, job.id, now))).toBe('not-allowed')
    expect(problem(b.offer(state, job.id, [thu[1]], now))).toBe('not-allowed')
  })
})

describe('owner tools', () => {
  it('blocks a window for customers and refuses a second visit on it', () => {
    must(b.quickAdd(state, { kind: 'block', slots: [wed[1]] }, now))
    expect(problem(b.submit(state, form([wed[1]]), now))).toBe('taken')
    expect(problem(b.quickAdd(state, { kind: 'visit', slots: [wed[1]], name: 'Ana' }, now))).toBe('taken')
  })
  it('needs a name or a phone for a quick visit', () => {
    expect(problem(b.quickAdd(state, { kind: 'visit', slots: [wed[1]] }, now))).toBe('missing')
    expect(must(b.quickAdd(state, { kind: 'visit', slots: [wed[1]], phone: '787-555-0100' }, now)).status).toBe('confirmed')
  })
  it('keeps visits when a new week is published', () => {
    const job = must(b.submit(state, form([wed[1]]), now))
    const week = '2027-02-01'
    state = { ...state, drafts: { [week]: [slot(THU, 9)] } }
    expect(state.published).toHaveLength(8)
    state = b.publishWeek(state, week, now)
    expect(state.published.map((s) => s.id)).toContain(wed[1].id)
    expect(state.published).toHaveLength(2)
    expect(get(job.id).slots[0].id).toBe(wed[1].id)
  })
  it('repeats the hours of one day and keeps the times that hold a visit', () => {
    must(b.quickAdd(state, { kind: 'visit', slots: [thu[1]], phone: '787-555-0100' }, now))
    const hours = [slot(WED, 7), slot(WED, 10), slot(WED, 18)]
    const next = b.repeatDay(state, [...hours, ...thu], hours, THU)
    expect(next.map((s) => s.start / 60).sort((x, y) => x - y)).toEqual([7, 10, 18])
    expect(next.find((s) => s.start === 600)!.id).toBe(thu[1].id)
    expect(next.every((s) => s.date === THU && !hours.some((h) => h.id === s.id))).toBe(true)
  })
  it('copies windows without customers, blocks or closed days', () => {
    must(b.quickAdd(state, { kind: 'block', slots: [wed[1]] }, now))
    state.closed = ['2027-02-11']
    state = b.copyWeek(state, '2027-02-01', '2027-02-08')
    const draft = state.drafts['2027-02-08']
    expect(draft.map((s) => s.date)).toEqual(Array(4).fill('2027-02-10'))
    expect(state.jobs).toHaveLength(1)
  })
  it('releases a storm day and gives those customers priority', () => {
    const job = must(b.submit(state, form([wed[1]]), now))
    must(b.confirm(state, job.id, now))
    state = b.moveForOutage(state, [job.id], now)
    expect([get(job.id).status, get(job.id).priority, heldBy(get(job.id)).length]).toEqual(['followup', true, 0])
  })
})

it('writes time ranges once per period', () => {
  expect(range(540, 600)).toBe('9:00 – 10:00 AM')
  expect(range(660, 720)).toBe('11:00 AM – 12:00 PM')
})
