import type { Lang } from './types.ts'

// Puerto Rico stays on Atlantic time (UTC-4) all year.
const OFFSET = 4 * 3600_000
const DAY = 86400_000

export const HOUR = 3600_000
export const at = (date: string, minutes: number) => Date.parse(`${date}T00:00:00Z`) + OFFSET + minutes * 60_000
export const dateOf = (ms: number) => new Date(ms - OFFSET).toISOString().slice(0, 10)
export const minutesOf = (ms: number) => Math.floor(((ms - OFFSET) % DAY) / 60_000)
export const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
export const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay()
export const monday = (date: string) => addDays(date, -((weekday(date) + 6) % 7))

const locale = (lang: Lang) => (lang === 'es' ? 'es-PR' : 'en-US')
const format = (date: string, lang: Lang, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(locale(lang), { timeZone: 'UTC', ...options })

export const longDate = (date: string, lang: Lang) => format(date, lang, { weekday: 'long', day: 'numeric', month: 'long' })
export const shortDate = (date: string, lang: Lang) => format(date, lang, { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '')
export const dayName = (date: string, lang: Lang) => format(date, lang, { weekday: 'short' }).replace('.', '')
export const shortMonth = (date: string, lang: Lang) => format(date, lang, { month: 'short' }).replace('.', '')
/** "21–27 dic", or "28 dic – 3 ene" across two months. */
export const weekRange = (from: string, to: string, lang: Lang) =>
  new Intl.DateTimeFormat(locale(lang), { timeZone: 'UTC', day: 'numeric', month: 'short' }).formatRange(new Date(`${from}T00:00:00Z`), new Date(`${to}T00:00:00Z`))
export const dayNumber = (date: string) => Number(date.slice(8))

export function clock(minutes: number, withPeriod = true) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  const time = `${h % 12 || 12}:${String(m).padStart(2, '0')}`
  return withPeriod ? `${time} ${h < 12 ? 'AM' : 'PM'}` : time
}

/** "9:00 – 10:00 AM" when both ends share a period. */
export const range = (start: number, end: number) =>
  `${clock(start, start < 720 !== end < 720)} – ${clock(end)}`

export function moment(ms: number, now: number, lang: Lang) {
  const date = dateOf(ms)
  const time = clock(minutesOf(ms))
  if (date === dateOf(now)) return lang === 'es' ? `hoy a las ${time}` : `today at ${time}`
  if (date === addDays(dateOf(now), 1)) return lang === 'es' ? `mañana a las ${time}` : `tomorrow at ${time}`
  return lang === 'es' ? `el ${longDate(date, lang)} a las ${time}` : `${longDate(date, lang)} at ${time}`
}
