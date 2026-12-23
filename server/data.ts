import pg from 'pg'
import type { Problem } from '../src/domain/bookings.ts'
import { heldBy } from '../src/domain/schedule.ts'
import { monday } from '../src/domain/time.ts'
import type { Invoice, Job, Settings, Slot, State } from '../src/domain/types.ts'

// Loads the booking state, runs a rule from src/domain on it and saves what changed.

pg.types.setTypeParser(pg.types.builtins.DATE, (v) => v)
pg.types.setTypeParser(pg.types.builtins.NUMERIC, Number)

type Row = Record<string, any>
const date = (ms: number | null) => (ms === null ? null : new Date(ms))
const ms = (value: Date | null) => value && value.getTime()

const toSlot = (r: Row): Slot => ({ id: r.opening ?? r.id, date: r.day, town: r.town, start: r.start_min, end: r.end_min })

function groupBy(rows: Row[], key: string) {
  const groups = new Map<string, Row[]>()
  for (const row of rows) groups.set(row[key], [...(groups.get(row[key]) ?? []), row])
  return (id: string) => groups.get(id) ?? []
}

async function load(db: pg.ClientBase): Promise<State> {
  const all = async (sql: string): Promise<Row[]> => (await db.query(sql)).rows
  const [business] = await all('select * from business')
  const towns = await all('select * from towns order by position')
  const services = await all('select * from services order by position')
  const townPrices = groupBy(await all('select * from town_prices'), 'service')
  const priceLog = await all('select * from price_changes order by id')
  const closed = await all('select day from closed_days order by day')
  const weeks = await all('select week from draft_weeks order by week')
  const openings = await all('select * from openings order by day, start_min')
  // Every job is read each time. One crew makes a few hundred a year. Archive old ones if this gets slow.
  const jobs = await all('select * from jobs order by seq')
  const times = groupBy(await all('select * from job_times order by position'), 'job')
  const history = groupBy(await all('select * from job_history order by position'), 'job')
  const invoices = await all('select * from invoices order by seq')
  const payments = groupBy(await all('select * from payments order by seq'), 'invoice')
  const photos = groupBy(await all('select id, job from photos order by seq'), 'job') // The pictures stay in the table.

  const settings: Settings = {
    phone: business.phone,
    license: business.license,
    urgentHours: business.urgent_hours,
    replyBefore: business.reply_before,
    replyBy: business.reply_by,
    replyNextDay: business.reply_next_day,
    travel: business.travel,
    closing: business.closing,
    weeksAhead: business.weeks_ahead,
    workDays: business.work_days,
    keepMonths: business.keep_months,
    billing: { taxRate: business.tax_rate, merchant: business.merchant, days: business.days_to_pay, firstNumber: business.first_invoice, howToPay: business.how_to_pay, address: business.billing_address },
    towns: towns.map((t) => ({ id: t.id, name: t.name, on: t.active })),
    services: services.map((s) => ({
      id: s.id,
      on: s.active,
      name: s.name,
      about: s.about,
      covers: s.covers,
      priceType: s.price_type,
      amount: s.amount,
      townAmounts: Object.fromEntries(townPrices(s.id).map((t) => [t.town, t.amount])),
      ivu: s.ivu,
      credited: s.credited,
      minutes: s.minutes,
      extraUnitMinutes: s.extra_unit_minutes,
      asksUnits: s.asks_units,
      urgent: s.urgent,
    })),
    priceLog: priceLog.map((p) => ({ at: ms(p.at)!, service: p.service, from: p.old_price, to: p.new_price })),
  }
  const drafts = openings.filter((o) => o.draft)
  return {
    offset: 0,
    settings,
    published: openings.filter((o) => !o.draft).map(toSlot),
    drafts: Object.fromEntries(weeks.map(({ week }) => [week, drafts.filter((o) => monday(o.day) === week).map(toSlot)])),
    closed: closed.map((c) => c.day),
    jobs: jobs.map((j) => ({
      id: j.id,
      code: j.code,
      key: j.retry_key,
      status: j.status,
      source: j.source,
      lang: j.lang,
      service: j.service,
      town: j.town ?? '',
      units: j.units,
      unitType: j.unit_type,
      name: j.name,
      phone: j.phone,
      address: j.address,
      area: j.area,
      landmark: j.landmark,
      floor: j.floor,
      gate: j.gate,
      pin: j.pin,
      note: j.note,
      bestTime: j.best_time,
      priority: j.priority,
      replyBy: ms(j.reply_by),
      slots: times(j.id).filter((t) => !t.proposed).map(toSlot),
      proposal: j.proposal_by && { by: j.proposal_by, until: ms(j.proposal_until)!, slots: times(j.id).filter((t) => t.proposed).map(toSlot) },
      price: j.price,
      photos: photos(j.id).map((p) => p.id),
      quote: j.quote,
      quoteAt: ms(j.quote_at),
      sent: j.sent,
      createdAt: ms(j.created_at)!,
      history: history(j.id).map((h) => ({ at: ms(h.at)!, who: h.who, what: h.what })),
    })),
    invoices: invoices.map((i) => ({
      id: i.id,
      job: i.job,
      number: i.number,
      status: i.status,
      lang: i.lang,
      to: { name: i.to_name, address: i.to_address },
      lines: i.lines,
      ivu: i.ivu,
      taxRate: i.tax_rate,
      credit: i.credit,
      days: i.days,
      payWith: i.pay_with,
      note: i.note,
      issued: i.issued,
      due: i.due,
      reminded: ms(i.reminded_at),
      createdAt: ms(i.created_at)!,
      payments: payments(i.id).map((p) => ({ id: p.id, on: p.paid_on, amount: p.amount, method: p.method })),
    })),
  }
}

/** Inserts a row, or updates it when `key` already exists. Column names come from this file only. */
function put(db: pg.ClientBase, table: string, row: Row, key?: string) {
  const names = Object.keys(row)
  const rest = names.filter((n) => n !== key).map((n) => `${n} = excluded.${n}`)
  const update = key ? ` on conflict (${key}) do update set ${rest.join(', ')}` : ''
  return db.query(`insert into ${table} (${names.join(', ')}) values (${names.map((_, i) => `$${i + 1}`).join(', ')})${update}`, Object.values(row))
}

async function saveSettings(db: pg.ClientBase, before: Settings, after: Settings) {
  await put(db, 'business', {
    id: true,
    phone: after.phone,
    license: after.license,
    urgent_hours: after.urgentHours,
    reply_before: after.replyBefore,
    reply_by: after.replyBy,
    reply_next_day: after.replyNextDay,
    travel: after.travel,
    closing: after.closing,
    weeks_ahead: after.weeksAhead,
    work_days: after.workDays,
    keep_months: after.keepMonths,
    tax_rate: after.billing.taxRate,
    merchant: after.billing.merchant,
    days_to_pay: after.billing.days,
    first_invoice: after.billing.firstNumber,
    how_to_pay: after.billing.howToPay,
    billing_address: after.billing.address,
  }, 'id')
  for (const [position, t] of after.towns.entries()) await put(db, 'towns', { id: t.id, position, name: t.name, active: t.on }, 'id')
  await db.query('delete from town_prices')
  for (const [position, s] of after.services.entries()) {
    await put(db, 'services', {
      id: s.id,
      position,
      active: s.on,
      name: s.name,
      about: s.about,
      covers: s.covers,
      price_type: s.priceType,
      amount: s.amount,
      ivu: s.ivu,
      credited: s.credited,
      minutes: s.minutes,
      extra_unit_minutes: s.extraUnitMinutes,
      asks_units: s.asksUnits,
      urgent: s.urgent,
    }, 'id')
    for (const [town, amount] of Object.entries(s.townAmounts)) await put(db, 'town_prices', { service: s.id, town, amount })
  }
  // The database refuses to delete a service or town that a job uses.
  await db.query('delete from services where id <> all($1)', [after.services.map((s) => s.id)])
  await db.query('delete from towns where id <> all($1)', [after.towns.map((t) => t.id)])
  for (const p of after.priceLog.slice(before.priceLog.length)) await put(db, 'price_changes', { at: date(p.at), service: p.service, old_price: p.from, new_price: p.to })
}

const slotRow = (s: Slot) => ({ day: s.date, town: s.town, start_min: s.start, end_min: s.end })

async function saveOpenings(db: pg.ClientBase, draft: boolean, slots: Slot[]) {
  await db.query('delete from openings where draft = $1', [draft])
  for (const s of slots) await put(db, 'openings', { draft, id: s.id, ...slotRow(s) })
}

async function saveJobs(db: pg.ClientBase, before: Job[], after: Job[]) {
  const old = new Map(before.map((j) => [j.id, j]))
  const changed = after.filter((j) => old.get(j.id) !== j)
  // Free every old time first, so jobs can trade times in one save.
  await db.query('delete from job_times where job = any($1)', [changed.map((j) => j.id)])
  for (const j of changed) {
    await put(db, 'jobs', {
      id: j.id,
      code: j.code,
      retry_key: j.key,
      status: j.status,
      source: j.source,
      lang: j.lang,
      service: j.service,
      town: j.town || null,
      units: j.units,
      unit_type: j.unitType,
      name: j.name,
      phone: j.phone,
      address: j.address,
      area: j.area,
      landmark: j.landmark,
      floor: j.floor,
      gate: j.gate,
      pin: j.pin,
      note: j.note,
      best_time: j.bestTime,
      priority: j.priority,
      reply_by: date(j.replyBy),
      proposal_by: j.proposal?.by ?? null,
      proposal_until: date(j.proposal?.until ?? null),
      price: j.price,
      quote: j.quote,
      quote_at: date(j.quoteAt),
      sent: j.sent,
      created_at: date(j.createdAt),
    }, 'id')
    // New photos come in through createPhotoApi, with their picture.
    if (j.photos.length < (old.get(j.id)?.photos.length ?? 0)) await db.query('delete from photos where job = $1 and id <> all($2)', [j.id, j.photos])
    const held = heldBy(j)
    const times = [...j.slots.map((s, position) => ({ s, position, proposed: false })), ...(j.proposal?.slots ?? []).map((s, position) => ({ s, position, proposed: true }))]
    for (const { s, position, proposed } of times) await put(db, 'job_times', { job: j.id, proposed, position, opening: s.id, ...slotRow(s), holds: held.includes(s) })
    for (const [position, h] of j.history.entries())
      if (position >= (old.get(j.id)?.history.length ?? 0)) await put(db, 'job_history', { job: j.id, position, at: date(h.at), who: h.who, what: h.what })
  }
}

async function saveInvoices(db: pg.ClientBase, before: Invoice[], after: Invoice[]) {
  const old = new Map(before.map((i) => [i.id, i]))
  await db.query('delete from invoices where id = any($1)', [before.filter((i) => !after.some((x) => x.id === i.id)).map((i) => i.id)])
  for (const i of after.filter((x) => old.get(x.id) !== x)) {
    await put(db, 'invoices', {
      id: i.id,
      job: i.job,
      number: i.number,
      status: i.status,
      lang: i.lang,
      to_name: i.to.name,
      to_address: i.to.address,
      lines: JSON.stringify(i.lines),
      ivu: i.ivu,
      tax_rate: i.taxRate,
      credit: i.credit,
      days: i.days,
      pay_with: i.payWith,
      note: i.note,
      issued: i.issued,
      due: i.due,
      reminded_at: date(i.reminded),
      created_at: date(i.createdAt),
    }, 'id')
    const had = old.get(i.id)?.payments ?? []
    await db.query('delete from payments where invoice = $1 and id <> all($2)', [i.id, i.payments.map((p) => p.id)])
    for (const p of i.payments.filter((x) => !had.some((y) => y.id === x.id))) await put(db, 'payments', { id: p.id, invoice: i.id, paid_on: p.on, amount: p.amount, method: p.method })
  }
}

async function save(db: pg.ClientBase, before: State, after: State) {
  if (after.settings !== before.settings) await saveSettings(db, before.settings, after.settings)
  if (after.closed !== before.closed) {
    await db.query('delete from closed_days')
    for (const day of after.closed) await put(db, 'closed_days', { day })
  }
  if (after.published !== before.published) await saveOpenings(db, false, after.published)
  if (after.drafts !== before.drafts) {
    await db.query('delete from draft_weeks')
    for (const week of Object.keys(after.drafts)) await put(db, 'draft_weeks', { week })
    await saveOpenings(db, true, Object.values(after.drafts).flat())
  }
  if (after.jobs !== before.jobs) await saveJobs(db, before.jobs, after.jobs)
  if (after.invoices !== before.invoices) await saveInvoices(db, before.invoices, after.invoices)
}

async function transaction<T>(pool: pg.Pool, begin: string, work: (db: pg.PoolClient) => Promise<T>): Promise<T> {
  const db = await pool.connect()
  let broken: Error | undefined
  try {
    await db.query(begin)
    const result = await work(db)
    await db.query('commit')
    return result
  } catch (error) {
    await db.query('rollback').catch((e) => { broken = e })
    throw error
  } finally {
    db.release(broken)
  }
}

export const read = (pool: pg.Pool) => transaction(pool, 'begin isolation level repeatable read read only', load)

/** Saves one change at a time. The next one waits, then sees the result of the first. */
const write = <T>(pool: pg.Pool, work: (db: pg.PoolClient, before: State) => Promise<T>) =>
  transaction(pool, 'begin', async (db) => {
    await db.query('select pg_advisory_xact_lock(1)')
    return work(db, await load(db))
  })

type No = { ok: false; problem: Problem }

/** Runs a booking action, such as submit or confirm. "also" saves more in the same transaction. */
export async function run<Yes extends { ok: true; state: State }>(
  pool: pg.Pool,
  action: (state: State, now: number) => Yes | No,
  now = Date.now(),
  also?: (db: pg.ClientBase, before: State, result: Yes) => Promise<void>,
): Promise<Yes | No> {
  try {
    return await write(pool, async (db, before) => {
      const result = action(before, now)
      if (result.ok) {
        await save(db, before, result.state)
        await also?.(db, before, result)
      }
      return result
    })
  } catch (error) {
    // The database's own rule against two jobs at one time.
    if (error instanceof pg.DatabaseError && error.constraint === 'one_job_per_time') return { ok: false, problem: 'taken' }
    throw error
  }
}

/** Changes settings or the week. */
export const update = (pool: pg.Pool, change: (state: State, now: number) => State, now = Date.now()) =>
  write(pool, async (db, before) => {
    const after = change(before, now)
    await save(db, before, after)
    return after
  })
