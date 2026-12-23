import type { Lang, Price, Service } from './types.ts'

const needsAmount = (type: Price['type']) => type === 'fixed' || type === 'from' || type === 'perUnit'

export function priceFor(service: Service, units: number, town: string | null): Price {
  const amount = (town ? service.townAmounts[town] : undefined) ?? service.amount
  return {
    type: service.priceType,
    amount: needsAmount(service.priceType) ? amount : null,
    units: service.asksUnits ? units : 1,
    ivu: service.ivu,
    credited: service.credited,
    covers: service.covers,
  }
}

/** False when the owner left the price blank. Zero counts as blank: only "free" means free. */
export const hasPrice = (price: Price) => price.type !== null && (!needsAmount(price.type) || (price.amount ?? 0) > 0)

/** Compares field by field, because the database returns fields in another order. */
export const samePrice = (a: Price, b: Price) =>
  a.type === b.type && a.amount === b.amount && a.units === b.units && a.ivu === b.ivu && a.credited === b.credited && a.covers.es === b.covers.es && a.covers.en === b.covers.en

export const money = (amount: number) =>
  amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 })

/** With cents, so amounts in a column line up. */
export const dollars = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

/** The only place that turns a price into words. Every screen and message uses it. */
export function priceText(price: Price, lang: Lang): { main: string; notes: string[] } {
  const es = lang === 'es'
  if (!hasPrice(price)) return { main: es ? 'Le confirmamos el costo antes de la visita.' : 'We confirm the cost before the visit.', notes: [] }

  const notes: string[] = []
  const covers = price.covers[lang].trim()
  let main = ''
  if (price.type === 'free') main = es ? 'Gratis' : 'Free'
  else if (price.type === 'quote') main = es ? 'Precio después de la visita' : 'Price after the visit'
  else {
    const amount = money(price.amount!)
    if (price.type === 'fixed') main = amount
    if (price.type === 'from') main = es ? `Desde ${amount}` : `From ${amount}`
    if (price.type === 'perUnit') {
      main = es ? `${amount} por unidad` : `${amount} per unit`
      if (price.units > 1) {
        const total = money(price.amount! * price.units)
        const count = price.units >= 4 ? '4+' : price.units
        notes.push(es ? `Estimado para ${count} unidades: ${total}` : `Estimate for ${count} units: ${total}`)
      }
    }
    if (price.ivu) notes.push(price.ivu === 'included' ? (es ? 'IVU incluido' : 'IVU tax included') : es ? 'Más IVU' : 'Plus IVU tax')
    if (price.credited) notes.push(es ? 'Se acredita si hace el trabajo con nosotros' : 'Credited if you hire us for the job')
  }
  if (covers) notes.push(covers)
  return { main, notes }
}

export const priceLine = (price: Price, lang: Lang) => {
  const { main, notes } = priceText(price, lang)
  return [main, ...notes].join('. ').replace('..', '.')
}

/** Reads what the owner typed. Blank gives null; anything that is not an amount gives undefined. */
export function parseAmount(input: string): number | null | undefined {
  const text = input.replace(/[$,\s]/g, '')
  if (!text) return null
  return /^\d{1,6}(\.\d{1,2})?$/.test(text) ? Number(text) : undefined
}
