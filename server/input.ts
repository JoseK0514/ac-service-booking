import { ANSWER_MAX, inOrder, type Turn } from '../src/domain/assistant.ts'
import type { CustomerAction } from '../src/domain/customer.ts'
import type { Business, JobFields, OwnerAction } from '../src/domain/owner.ts'
import { KEEP_CHOICES } from '../src/domain/privacy.ts'
import { addDays, monday } from '../src/domain/time.ts'
import { isTown } from '../src/domain/towns.ts'
import type { InvoiceAction } from '../src/domain/invoices.ts'
import type { Billing, Details, Floor, InvoiceBody, Lang, PayMethod, Price, PriceType, QuoteResult, Service, Slot, UnitType } from '../src/domain/types.ts'

// Reads what a browser sent. Anything unexpected throws, so it never reaches the rules or the database.

export class BadInput extends Error {}
type Fields = Record<string, unknown>

const fields = (value: unknown): Fields => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new BadInput('object')
  return value as Fields
}
const text = (value: unknown, max: number) => {
  if (typeof value !== 'string' || value.length > max || value.includes('\0')) throw new BadInput('text')
  return value.trim()
}
const flag = (value: unknown) => {
  if (typeof value !== 'boolean') throw new BadInput('flag')
  return value
}
const oneOf = <T,>(value: unknown, allowed: readonly T[]) => {
  if (!allowed.includes(value as T)) throw new BadInput('choice')
  return value as T
}
export const key = (value: unknown) => {
  if (typeof value !== 'string' || !/^\w{16,64}$/.test(value)) throw new BadInput('key')
  return value
}

const lang = (v: unknown) => oneOf<Lang>(v, ['es', 'en'])
const units = (v: unknown) => oneOf(v, [1, 2, 3, 4])
const unitType = (v: unknown) => oneOf<UnitType | null>(v, ['split', 'central', 'window', 'unknown', null])

function details(value: unknown): Details {
  const d = fields(value)
  return {
    name: text(d.name, 80),
    phone: text(d.phone, 30),
    address: text(d.address, 200),
    area: text(d.area, 120),
    town: town(d.town),
    landmark: text(d.landmark, 200),
    floor: oneOf<Floor | null>(d.floor, ['first', 'second', 'apartment', null]),
    gate: flag(d.gate),
  }
}

/** From the list, so nobody can write something else where emails and old records show the town. */
function town(value: unknown): string {
  const name = text(value, 40)
  if (name && !isTown(name)) throw new BadInput('town')
  return name
}

/** Only compared with the current price. It is never saved. */
function price(value: unknown): Price {
  const p = fields(value)
  const covers = fields(p.covers)
  if (p.amount !== null && typeof p.amount !== 'number') throw new BadInput('amount')
  return {
    type: oneOf<PriceType | null>(p.type, ['fixed', 'from', 'perUnit', 'quote', 'free', null]),
    amount: p.amount,
    units: units(p.units),
    ivu: oneOf<Price['ivu']>(p.ivu, ['included', 'added', null]),
    credited: flag(p.credited),
    // Not trimmed: it has to match the owner's text exactly.
    covers: { es: String(covers.es), en: String(covers.en) },
  }
}

/** The talk with the assistant so far. It ends with the customer's new question. */
export function readQuestion(value: unknown): Turn[] {
  const { turns } = fields(value)
  if (!Array.isArray(turns) || turns.length > 20) throw new BadInput('turns')
  const read = turns.map((turn): Turn => {
    const t = fields(turn)
    return { who: oneOf<Turn['who']>(t.who, ['customer', 'assistant']), text: text(t.text, ANSWER_MAX) }
  })
  if (!inOrder(read)) throw new BadInput('turns')
  return read
}

export function readAction(value: unknown): CustomerAction {
  const v = fields(value)
  switch (v.action) {
    case 'submit':
      return { action: 'submit', key: key(v.key), lang: lang(v.lang), service: text(v.service, 64), units: units(v.units), unitType: unitType(v.unitType), opening: text(v.opening, 64), details: details(v.details), seenPrice: price(v.seenPrice), trap: text(v.trap ?? '', 500) }
    case 'call':
      return { action: 'call', key: key(v.key), lang: lang(v.lang), service: v.service === null ? null : text(v.service, 64), units: units(v.units), unitType: unitType(v.unitType), name: text(v.name, 80), phone: text(v.phone, 30), bestTime: oneOf(v.bestTime, ['', 'morning', 'afternoon']), trap: text(v.trap ?? '', 500) }
    case 'answer':
      return { action: 'answer', code: key(v.code), accept: flag(v.accept), opening: text(v.opening, 64) }
    case 'change':
      return { action: 'change', code: key(v.code), opening: text(v.opening, 64) }
    case 'cancel':
      return { action: 'cancel', code: key(v.code) }
    case 'edit':
      return { action: 'edit', code: key(v.code), pin: text(v.pin, 500) }
    case 'removePhoto':
      return { action: 'removePhoto', code: key(v.code), photo: key(v.photo) }
    // Adding one goes through createPhotoApi, because it carries the picture.
  }
  throw new BadInput('action')
}

// The owner's side. The owner is trusted, but a broken page or an old one is not.

const id = (value: unknown) => {
  if (typeof value !== 'string' || !/^[\w-]{1,64}$/.test(value)) throw new BadInput('id')
  return value
}
const whole = (value: unknown, min: number, max: number) => {
  if (!Number.isInteger(value) || (value as number) < min || (value as number) > max) throw new BadInput('number')
  return value as number
}
const list = <T,>(value: unknown, max: number, item: (v: unknown) => T) => {
  if (!Array.isArray(value) || value.length > max) throw new BadInput('list')
  return value.map(item)
}
const unique = <T extends { id: string }>(items: T[]) => {
  if (new Set(items.map((i) => i.id)).size !== items.length) throw new BadInput('repeated')
  return items
}
const day = (value: unknown) => {
  if (typeof value !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(value) || Number.isNaN(Date.parse(value)) || addDays(value, 0) !== value) throw new BadInput('day')
  return value
}
const week = (value: unknown) => {
  const w = day(value)
  if (monday(w) !== w) throw new BadInput('week')
  return w
}
const both = (value: unknown, max: number) => {
  const t = fields(value)
  return { es: text(t.es, max), en: text(t.en, max) }
}
/** Dollars with cents, above zero. Not charging is its own price type. */
const amount = (value: unknown) => {
  if (typeof value !== 'number' || !(value > 0 && value < 1_000_000) || Math.abs(value * 100 - Math.round(value * 100)) > 1e-6) throw new BadInput('amount')
  return value
}

function slots(value: unknown, from: string, to: string): Slot[] {
  const all = unique(list(value, 100, (v) => {
    const s = fields(v)
    const slot = { id: id(s.id), date: day(s.date), start: whole(s.start, 0, 1439), end: whole(s.end, 1, 1440) }
    if (slot.start >= slot.end || slot.date < from || slot.date > to) throw new BadInput('time')
    return slot
  }))
  if (all.some((a) => all.some((b) => a !== b && a.date === b.date && a.start < b.end && b.start < a.end))) throw new BadInput('overlap')
  return all
}

function service(value: unknown): Service {
  const s = fields(value)
  const priceType = oneOf<PriceType | null>(s.priceType, ['fixed', 'from', 'perUnit', 'quote', 'free', null])
  const result: Service = {
    id: id(s.id),
    on: flag(s.on),
    removed: false,
    name: both(s.name, 80),
    about: both(s.about, 600),
    covers: both(s.covers, 300),
    priceType,
    amount: s.amount === null ? null : amount(s.amount),
    ivu: oneOf<Service['ivu']>(s.ivu, ['included', 'added', null]),
    credited: flag(s.credited),
    minutes: whole(s.minutes, 15, 999),
    extraUnitMinutes: whole(s.extraUnitMinutes, 0, 999),
    asksUnits: flag(s.asksUnits),
    urgent: flag(s.urgent),
  }
  const priced = result.amount !== null
  if (!result.name.es || (priced && !['fixed', 'from', 'perUnit'].includes(priceType!))) throw new BadInput('service')
  return result
}

function business(value: unknown): Business {
  const b = fields(value)
  return {
    phone: ownPhone(b.phone),
    license: text(b.license, 60),
    urgentHours: text(b.urgentHours, 120),
    replyBefore: whole(b.replyBefore, 0, 1439),
    replyBy: whole(b.replyBy, 0, 1439),
    replyNextDay: whole(b.replyNextDay, 0, 1439),
    travel: whole(b.travel, 0, 240),
    keepMonths: oneOf<number | null>(b.keepMonths, [...KEEP_CHOICES, null]),
    assistant: flag(b.assistant),
  }
}
const ownPhone = (value: unknown) => {
  if (typeof value !== 'string' || !/^(\+1\d{10})?$/.test(value)) throw new BadInput('phone')
  return value
}

const LIMITS = { name: 80, phone: 30, address: 200, area: 120, landmark: 200, note: 1000, pin: 500, service: 64 }
function jobFields(value: unknown): JobFields {
  const f = fields(value)
  const read = Object.fromEntries(Object.entries(LIMITS).flatMap(([name, max]) => (f[name] === undefined ? [] : [[name, text(f[name], max)]])))
  return f.town === undefined ? read : { ...read, town: town(f.town) }
}

/** Zero is fine on a line or as a credit. */
const orZero = (value: unknown) => (value === 0 ? 0 : amount(value))

function percent(value: unknown): number | null {
  if (value === null) return null
  if (typeof value !== 'number' || !(value > 0 && value < 100) || Math.abs(value * 1000 - Math.round(value * 1000)) > 1e-6) throw new BadInput('rate')
  return value
}

function invoiceBody(value: unknown): InvoiceBody {
  const b = fields(value)
  return {
    lines: list(b.lines, 30, (v) => {
      const l = fields(v)
      const qty = amount(l.qty)
      if (qty > 9999) throw new BadInput('quantity')
      return { what: text(l.what, 200), qty, price: l.price === null ? null : orZero(l.price), taxed: flag(l.taxed) }
    }),
    ivu: oneOf<InvoiceBody['ivu']>(b.ivu, ['added', 'included', 'none']),
    taxRate: percent(b.taxRate),
    credit: orZero(b.credit),
    days: whole(b.days, 0, 90),
    payWith: text(b.payWith, 200),
    note: text(b.note, 500),
  }
}

function billing(value: unknown): Billing {
  const b = fields(value)
  return { taxRate: percent(b.taxRate), merchant: text(b.merchant, 40), days: b.days === null ? null : whole(b.days, 0, 90), firstNumber: whole(b.firstNumber, 1, 9_999_999), howToPay: text(b.howToPay, 200), address: text(b.address, 200) }
}

function readInvoiceAction(v: Fields): InvoiceAction | null {
  switch (v.action) {
    case 'saveInvoice': {
      const c = v.customer === null ? null : fields(v.customer)
      return { action: 'saveInvoice', invoice: key(v.invoice), job: id(v.job), customer: c && { name: text(c.name, 80), phone: text(c.phone, 30), address: text(c.address, 200) }, body: invoiceBody(v.body) }
    }
    case 'issueInvoice':
      return { action: 'issueInvoice', invoice: key(v.invoice), total: orZero(v.total) }
    case 'discardInvoice':
    case 'voidInvoice':
      return { action: v.action, invoice: key(v.invoice) }
    case 'pay': {
      const p = fields(v.payment)
      return { action: 'pay', invoice: key(v.invoice), payment: { id: key(p.id), on: day(p.on), amount: amount(p.amount), method: oneOf<PayMethod>(p.method, ['cash', 'ath', 'check', 'card', 'transfer', 'other']) } }
    }
    case 'unpay':
      return { action: 'unpay', invoice: key(v.invoice), payment: key(v.payment) }
    case 'reminded':
      return { action: 'reminded', invoices: list(v.invoices, 100, key) }
    case 'billing':
      return { action: 'billing', billing: billing(v.billing) }
  }
  return null
}

export function readOwnerAction(value: unknown): OwnerAction {
  const v = fields(value)
  const opening = () => text(v.opening, 64)
  switch (v.action) {
    case 'confirm':
    case 'decline':
    case 'cancel':
    case 'offer':
    case 'schedule':
      return { action: v.action, id: id(v.id), opening: opening() }
    case 'keep':
    case 'erase':
      return { action: v.action, id: id(v.id) }
    case 'finish':
      return { action: 'finish', id: id(v.id), outcome: oneOf(v.outcome, ['completed', 'noshow'] as const) }
    case 'quote':
      return { action: 'quote', id: id(v.id), quote: oneOf<QuoteResult>(v.quote, ['sent', 'won', 'lost', 'silent']) }
    case 'edit':
      return { action: 'edit', id: id(v.id), fields: jobFields(v.fields) }
    case 'sent':
      return { action: 'sent', id: id(v.id), message: id(v.message) }
    case 'add':
      return { action: 'add', key: key(v.key), kind: oneOf(v.kind, ['block', 'visit'] as const), opening: opening(), name: text(v.name, 80), phone: text(v.phone, 30) }
    case 'outage':
      return { action: 'outage', ids: list(v.ids, 50, id) }
    case 'draft':
    case 'copy':
    case 'discard':
      return { action: v.action, week: week(v.week) }
    case 'day': {
      const [w, date] = [week(v.week), day(v.date)]
      if (monday(date) !== w) throw new BadInput('day')
      return { action: 'day', week: w, date, slots: slots(v.slots, date, date) }
    }
    case 'publish': {
      const w = week(v.week)
      return { action: 'publish', week: w, slots: slots(v.slots, w, addDays(w, 6)) }
    }
    case 'service':
      return { action: 'service', service: service(v.service), lang: lang(v.lang) }
    case 'removeService':
      return { action: 'removeService', service: id(v.service) }
    case 'business':
      return { action: 'business', business: business(v.business) }
  }
  const invoice = readInvoiceAction(v)
  if (invoice) return invoice
  throw new BadInput('action')
}
