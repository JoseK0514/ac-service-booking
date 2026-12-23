import type { CustomerAction } from '../src/domain/customer.ts'
import type { Details, Floor, Lang, Price, PriceType, UnitType } from '../src/domain/types.ts'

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
const key = (value: unknown) => {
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
    landmark: text(d.landmark, 200),
    floor: oneOf<Floor | null>(d.floor, ['first', 'second', 'apartment', null]),
    gate: flag(d.gate),
  }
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

export function readAction(value: unknown): CustomerAction {
  const v = fields(value)
  switch (v.action) {
    case 'submit':
      return { action: 'submit', key: key(v.key), lang: lang(v.lang), service: text(v.service, 64), town: text(v.town, 64), units: units(v.units), unitType: unitType(v.unitType), opening: text(v.opening, 64), details: details(v.details), seenPrice: price(v.seenPrice) }
    case 'call':
      return { action: 'call', key: key(v.key), lang: lang(v.lang), service: v.service === null ? null : text(v.service, 64), town: text(v.town, 64), units: units(v.units), unitType: unitType(v.unitType), name: text(v.name, 80), phone: text(v.phone, 30), bestTime: oneOf(v.bestTime, ['', 'morning', 'afternoon']) }
    case 'answer':
      return { action: 'answer', code: key(v.code), accept: flag(v.accept), opening: text(v.opening, 64) }
    case 'change':
      return { action: 'change', code: key(v.code), opening: text(v.opening, 64) }
    case 'cancel':
      return { action: 'cancel', code: key(v.code) }
    case 'edit':
      return { action: 'edit', code: key(v.code), pin: text(v.pin, 500) }
  }
  throw new BadInput('action')
}
