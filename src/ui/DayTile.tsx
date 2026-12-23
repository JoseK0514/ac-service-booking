import { dayName, dayNumber, shortMonth } from '../domain/time'
import { useLang } from '../lang'

const looks = {
  /** Asked for, and still waiting for an answer. */
  asked: 'border-blue text-blue-deep',
  /** Agreed. */
  set: 'border-blue bg-blue text-white',
  /** Over, or only a date. */
  plain: 'border-rule text-ink',
}
export type DayLook = keyof typeof looks

/** The date as a leaf of a wall calendar. An outline is a question and a solid leaf is a promise. The words next to it say the date in full. */
export function DayTile({ date, look = 'plain', big }: { date: string; look?: DayLook; big?: boolean }) {
  const { lang } = useLang()
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 flex-col items-center justify-center rounded-control border-2 leading-none transition-colors duration-300 ease-snap ${big ? 'min-h-21 min-w-18 gap-1 px-2 text-label' : 'min-h-15 min-w-12 gap-0.5 px-1 text-meta'} ${looks[look]}`}>
      <span className="font-medium">{dayName(date, lang)}</span>
      <span className={`font-bold tabular-nums ${big ? 'text-[2rem]' : 'text-[1.25rem]'}`}>{dayNumber(date)}</span>
      <span className="font-medium">{shortMonth(date, lang)}</span>
    </span>
  )
}
