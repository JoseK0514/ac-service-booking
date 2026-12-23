import { blankBilling } from './invoices.ts'
import { blankJob, newCode } from './bookings.ts'
import { priceFor } from './pricing.ts'
import { isWorkDay, nextWorkDay } from './schedule.ts'
import { addDays, at, dateOf, HOUR, monday, weekday } from './time.ts'
import type { Job, Service, Settings, Slot, State } from './types.ts'

// Example data for the preview. Services, towns, hours and people are made up.
// Prices stay blank: the owner types them in Ajustes.

const service = (id: string, es: [string, string], en: [string, string], rest: Partial<Service>): Service => ({
  id,
  on: true,
  name: { es: es[0], en: en[0] },
  about: { es: es[1], en: en[1] },
  priceType: null,
  amount: null,
  townAmounts: {},
  ivu: null,
  credited: false,
  covers: { es: '', en: '' },
  minutes: 60,
  extraUnitMinutes: 0,
  asksUnits: false,
  urgent: false,
  ...rest,
})

export const defaultSettings = (): Settings => ({
  phone: '+17875550100',
  license: '',
  urgentHours: '8 AM – 5 PM',
  replyBefore: 16 * 60,
  replyBy: 19 * 60,
  replyNextDay: 12 * 60,
  travel: 30,
  closing: 17 * 60,
  weeksAhead: 3,
  workDays: [1, 2, 3, 4, 5],
  keepMonths: null,
  billing: blankBilling(),
  towns: [
    { id: 'caguas', name: 'Caguas', on: true },
    { id: 'carolina', name: 'Carolina', on: true },
  ],
  services: [
    service('install', ['Instalar un aire', 'Visitamos, medimos el espacio y preparamos la cotización.'], ['Install an AC', 'We visit, measure the space and prepare a quote.'], { asksUnits: true, extraUnitMinutes: 15 }),
    service('replace', ['Reemplazar un aire', 'Revisamos la unidad actual y le recomendamos el reemplazo.'], ['Replace an AC', 'We check the current unit and recommend a replacement.'], { asksUnits: true, extraUnitMinutes: 15 }),
    service('repair', ['Reparar un aire', 'No enfría, gotea, hace ruido o no prende.'], ['Repair an AC', 'It isn’t cooling, leaks, makes noise or won’t turn on.'], { asksUnits: true, extraUnitMinutes: 30, urgent: true }),
    service('clean', ['Limpieza', 'Limpieza y revisión de sus unidades.'], ['Cleaning', 'Cleaning and checkup for your units.'], { asksUnits: true, extraUnitMinutes: 45 }),
  ],
  priceLog: [],
})

const WINDOWS = [8, 10, 13, 15].map((h) => [h * 60, (h + 1) * 60] as const)

function weekOf(start: string, closed: string[]): Slot[] {
  return Array.from({ length: 5 }, (_, i) => addDays(start, i))
    .filter((date) => !closed.includes(date))
    .flatMap((date) =>
      WINDOWS.map(([from, to]) => {
        const town = (weekday(date) + (from >= 720 ? 1 : 0)) % 2 ? 'caguas' : 'carolina'
        return { id: newCode(8), date, town, start: from, end: to }
      }),
    )
}

export function seed(realNow: number): State {
  const settings = defaultSettings()
  const today = dateOf(realNow)
  const year = Number(today.slice(0, 4))
  const closed = [year, year + 1].flatMap((y) => [`${y}-12-25`, `${y}-01-01`, `${y}-01-06`])
  const base = { settings, closed }
  // The preview opens on a working morning, whatever the real time is.
  const day = isWorkDay(base, today) ? today : nextWorkDay(base, today)
  const now = at(day, 8 * 60 + 40)
  const first = monday(day)
  const published = [0, 7, 14, 21].flatMap((n) => weekOf(addDays(first, n), closed))
  const state: State = { offset: now - realNow, settings, published, drafts: {}, closed, jobs: [], invoices: [] }

  const slot = (date: string, i: number) => published.find((s) => s.date === date && s.start === WINDOWS[i][0])!
  const next = nextWorkDay(base, day)
  const after = nextWorkDay(base, next)
  const person = (name: string, phone: string, address: string, area: string, rest: Partial<Job>) => {
    const s = settings.services.find((x) => x.id === rest.service)
    return blankJob(now, { name, phone, address, area, town: rest.slots?.[0]?.town ?? 'caguas', price: s ? priceFor(s, rest.units ?? 1, null) : null, ...rest })
  }
  state.jobs = [
    person('Marisol Vega', '+17875550111', 'Calle Ejemplo 12', 'Urb. Villa Demo', { service: 'install', status: 'confirmed', slots: [slot(day, 1)], units: 2, unitType: 'split', floor: 'second', gate: true, landmark: 'Portón blanco al lado del parque', createdAt: now - 40 * HOUR }),
    person('Héctor Rosa', '+17875550122', 'Carr. Ejemplo Km 3.4', 'Bo. Muestra', { service: 'repair', status: 'confirmed', slots: [slot(day, 2)], unitType: 'split', floor: 'first', createdAt: now - 30 * HOUR }),
    person('Luz Marrero', '+17875550133', 'Calle Modelo 8', 'Urb. Prueba', { service: 'clean', status: 'requested', slots: [slot(next, 1)], units: 2, unitType: 'split', floor: 'first', replyBy: at(day, 12 * 60), createdAt: now - 14 * HOUR }),
    person('Iván Colón', '+17875550144', 'Cond. Demo, Apt. 4B', 'Ave. Ejemplo', { service: 'replace', status: 'requested', slots: [slot(after, 0)], unitType: 'central', floor: 'apartment', gate: true, replyBy: at(day, 19 * 60), createdAt: now - HOUR }),
    person('Nilda Torres', '+17875550155', '', '', { service: 'repair', status: 'call', source: 'call', bestTime: 'morning', town: 'caguas', createdAt: now - 2 * HOUR }),
    person('Rafael Ortiz', '+17875550166', 'Calle Muestra 31', 'Urb. Demo', { service: 'install', status: 'completed', slots: [], quote: 'sent', quoteAt: now - 72 * HOUR, createdAt: now - 200 * HOUR }),
    blankJob(now, { status: 'blocked', source: 'block', slots: [slot(next, 3)], town: slot(next, 3).town }),
  ]
  return state
}
