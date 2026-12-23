import { readdirSync, readFileSync } from 'node:fs'
import pg from 'pg'
import { afterAll, beforeAll, beforeEach, expect, inject, it } from 'vitest'
import * as b from '../src/domain/bookings'
import { priceFor } from '../src/domain/pricing'
import { defaultSettings, seed } from '../src/domain/seed'
import { at } from '../src/domain/time'
import type { Slot, State } from '../src/domain/types'
import { read, run, update } from './data'

const TUE = '2027-02-02'
const WED = '2027-02-03'
const THU = '2027-02-04'
const now = at(TUE, 9 * 60)

const connect = (max: number) => new pg.Pool({ host: '127.0.0.1', port: inject('port'), user: 'postgres', database: 'postgres', max })
const pool = connect(12)
afterAll(() => pool.end())

beforeAll(async () => {
  for (const file of readdirSync('db').sort()) await pool.query(readFileSync(`db/${file}`, 'utf8'))
})

const slot = (date: string, hour: number, town = 'caguas'): Slot => ({ id: `${date}-${hour}`, date, town, start: hour * 60, end: hour * 60 + 60 })
const day = (date: string) => [8, 10, 13, 15].map((h) => slot(date, h))
const [wed8, wed10, wed13] = day(WED)
const [, thu10] = day(THU)

beforeEach(async () => {
  await pool.query('truncate jobs, openings, draft_weeks, closed_days, price_changes, services, towns cascade')
  await update(pool, (s) => ({ ...s, settings: defaultSettings(), published: [...day(WED), ...day(THU)] }), now)
})

let n = 0
const form = (first: Slot, extra: Partial<b.Submission> = {}): b.Submission => ({
  key: b.newCode(), service: 'install', town: 'caguas', units: 1, unitType: null, slots: [first], name: 'Ana Demo', phone: `787-555-0${100 + ++n}`,
  address: 'Calle 1', area: '', landmark: '', floor: null, gate: false, seenPrice: priceFor(defaultSettings().services[0], extra.units ?? 1, 'caguas'), ...extra,
})
const send = (f: b.Submission, when = now) => run(pool, (s, t) => b.submit(s, f, t), when)
const must = async (r: Promise<b.Result>) => {
  const result = await r
  if (!result.ok) throw new Error(result.problem)
  return result.job
}
const outcome = async (r: Promise<b.Result>) => {
  const result = await r
  return result.ok ? result.job.status : result.problem
}

it('starts with no prices', async () => {
  const { settings } = await read(pool)
  for (const s of settings.services) expect([s.priceType, s.amount, s.townAmounts]).toEqual([null, null, {}])
})

it('returns everything it saved', async () => {
  const example = seed(now)
  const { settings, published, closed, jobs } = example
  const priced = { ...settings, license: 'DEMO', services: settings.services.map((s, i) => (i ? s : { ...s, priceType: 'perUnit' as const, amount: 7.25, townAmounts: { carolina: 8 }, ivu: 'added' as const })), priceLog: [{ at: now, service: 'install', from: '', to: 'x' }] }
  const wanted: State = { offset: 0, settings: priced, published, closed: [...closed].sort(), drafts: { '2027-02-08': [slot('2027-02-09', 8)], '2027-02-15': [] }, jobs }
  await update(pool, () => wanted, now)
  expect(await read(pool)).toEqual({ ...wanted, published: [...published].sort((x, y) => x.date.localeCompare(y.date) || x.start - y.start) })
})

it('gives one opening to one of ten customers sending together', async () => {
  const results = await Promise.all(Array.from({ length: 10 }, () => outcome(send(form(wed10)))))
  expect(results.sort()).toEqual(['requested', ...Array(9).fill('taken')])
  expect((await read(pool)).jobs).toHaveLength(1)
})

it('creates one request when the same form arrives ten times together', async () => {
  const f = form(wed10)
  const jobs = await Promise.all(Array.from({ length: 10 }, () => must(send(f))))
  expect(new Set(jobs.map((j) => j.id)).size).toBe(1)
  expect((await read(pool)).jobs).toHaveLength(1)
})

it('refuses a second job at one time without help from the app', async () => {
  const job = await must(send(form(wed10)))
  const other = await must(send(form(thu10)))
  const insert = (id: string, start: number) =>
    pool.query("insert into job_times (job, proposed, position, opening, day, town, start_min, end_min, holds) values ($1, true, 0, 'x', $2, 'caguas', $3, $4, true)", [id, WED, start, start + 60])
  await expect(insert(other.id, 10 * 60 + 30)).rejects.toMatchObject({ constraint: 'one_job_per_time' })
  await expect(insert(other.id, 11 * 60)).resolves.toBeTruthy() // Touching is not overlapping.
  await expect(insert(job.id, 10 * 60 + 30 - 60)).resolves.toBeTruthy() // The same job may overlap itself.
})

it('answers "taken" when only the database notices the clash', async () => {
  await must(send(form(wed10)))
  // A broken rule that ignores who holds the time.
  const careless = (s: State, t: number): b.Result => {
    const job = b.blankJob(t, { status: 'confirmed', slots: [wed10], town: 'caguas', name: 'Eva Demo' })
    return { ok: true, job, state: { ...s, jobs: [...s.jobs, job] } }
  }
  expect(await outcome(run(pool, careless, now))).toBe('taken')
  expect((await read(pool)).jobs).toHaveLength(1)
})

it('a block and a customer cannot both win', async () => {
  const block = run(pool, (s, t) => b.quickAdd(s, { kind: 'block', slots: [wed10] }, t), now)
  const results = await Promise.all([outcome(block), outcome(send(form(wed10)))])
  expect(results.filter((r) => r === 'taken')).toHaveLength(1)
})

it('late reply: frees the time, then confirms only while it is still free', async () => {
  const job = await must(send(form(thu10)))
  const late = at(TUE, 19 * 60 + 1)
  const confirm = () => run(pool, (s, t) => b.confirm(s, job.id, t), late)
  await must(send(form(thu10), late))
  expect(await outcome(confirm())).toBe('taken')
  const [first] = (await read(pool)).jobs
  expect(first.status).toBe('late')
  await must(run(pool, (s, t) => b.decline(s, s.jobs[1].id, t), late))
  expect(await outcome(confirm())).toBe('confirmed')
})

it('moves a visit onto part of its own time and frees the rest', async () => {
  const job = await must(send(form(wed8, { units: 3 }))) // 90 minutes plus travel needs 8:00 only
  await must(run(pool, (s, t) => b.confirm(s, job.id, t), now))
  const half: Slot = { id: 'half', date: WED, town: 'caguas', start: 8 * 60 + 30, end: 9 * 60 + 30 }
  await must(run(pool, (s, t) => b.offer(s, job.id, [half], t), now))
  await must(run(pool, (s, t) => b.answerOffer(s, job.id, true, t), now))
  expect((await read(pool)).jobs[0].slots).toEqual([half])
  await expect(outcome(run(pool, (s, t) => b.quickAdd(s, { kind: 'visit', slots: [wed8], name: 'Eva Demo' }, t), now))).resolves.toBe('taken')
  await expect(outcome(run(pool, (s, t) => b.quickAdd(s, { kind: 'visit', slots: [wed10], name: 'Eva Demo' }, t), now))).resolves.toBe('confirmed')
})

it('expired offers give the time back', async () => {
  const job = await must(send(form(wed10)))
  await must(run(pool, (s, t) => b.offer(s, job.id, [thu10], t), now))
  expect(await outcome(send(form(thu10)))).toBe('taken')
  const later = at(TUE, 13 * 60 + 1)
  expect(await outcome(send(form(thu10), later))).toBe('requested')
  expect(await outcome(run(pool, (s, t) => b.answerOffer(s, job.id, true, t), later))).toBe('expired')
})

it('keeps a draft away from customers and keeps visits when it is published', async () => {
  await must(send(form(wed10)))
  await update(pool, (s) => ({ ...s, drafts: { '2027-02-01': [wed13] } }), now)
  expect((await read(pool)).published).toHaveLength(8)
  await update(pool, (s, t) => b.publishWeek(s, '2027-02-01', t), now)
  const after = await read(pool)
  expect(after.published.map((s) => s.id)).toEqual([wed10.id, wed13.id])
  expect(after.drafts).toEqual({})
})

it('saves nothing when a change fails halfway', async () => {
  const before = await read(pool)
  const bad = update(pool, (s) => ({ ...s, published: [], closed: [WED], drafts: { '2027-02-01': [slot(WED, 8), { ...slot(WED, 8), id: 'twice' }] } }), now)
  await expect(bad).rejects.toMatchObject({ constraint: 'openings_overlap' })
  expect(await read(pool)).toEqual(before)
})

it('keeps the price a customer saw after the owner changes it', async () => {
  const job = await must(send(form(wed10)))
  await update(pool, (s) => ({ ...s, settings: { ...s.settings, services: s.settings.services.map((x) => ({ ...x, priceType: 'fixed', amount: 7 })) } }), now)
  expect(await outcome(send(form(thu10)))).toBe('price-changed')
  expect((await read(pool)).jobs.find((j) => j.id === job.id)!.price!.amount).toBeNull()
})
