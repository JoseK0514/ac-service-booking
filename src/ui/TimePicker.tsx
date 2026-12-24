import { useId, useRef, useState } from 'react'
import type { Option } from '../domain/schedule'
import { addDays, clock, dayName, dayNumber, longDate, monday, shortMonth } from '../domain/time'
import type { Slot } from '../domain/types'
import { useLang } from '../lang'

/** The parts of a day, by the minute an arrival window starts. */
const PARTS = [
  { from: 0, name: { es: 'Mañana', en: 'Morning' } },
  { from: 12 * 60, name: { es: 'Tarde', en: 'Afternoon' } },
  { from: 18 * 60, name: { es: 'Noche', en: 'Evening' } },
]
// Written without findLast, which older iPhones lack.
const partOf = (start: number) => PARTS.filter((p) => start >= p.from).pop()!
const period = (minutes: number) => (minutes < 12 * 60 ? 'AM' : 'PM')

/** The hours in large figures and AM or PM small beside them, once when both ends share it. */
function Window({ start, end }: { start: number; end: number }) {
  const small = (minutes: number) => <span className="text-meta font-medium"> {period(minutes)}</span>
  return (
    <span className="text-title whitespace-nowrap tabular-nums">
      {clock(start, false)}{period(start) !== period(end) && small(start)} – {clock(end, false)}{small(end)}
    </span>
  )
}

/**
 * A small calendar, then that day's open arrival windows under the part of the day they fall in.
 * A day only speaks up when it is nearly full or full. Taken windows are counted in one line, not listed.
 * Days first, times after: from the Time Slot Picker by klyv-ui on 21st.dev, rebuilt on native radios:
 * https://21st.dev/@klyv-ui/components/time-slot-picker
 */
export function TimePicker({ options, value, onChange, error }: { options: Option[]; value: Slot | null; onChange: (option: Option) => void; error?: string }) {
  const { lang, tx, pick } = useLang()
  const id = useId()
  const times = useRef<HTMLFieldSetElement>(null)
  const days = [...new Set(options.map((o) => o.date))].sort()
  const [chosen, setChosen] = useState<string | null>(null)
  const firstOpen = options.find((o) => o.free)?.date ?? days[0]
  const day = [chosen, value?.date, firstOpen].find((d) => d && days.includes(d))
  const open = (date: string) => options.filter((o) => o.date === date && o.free).length
  if (!day) return null

  // Monday to Friday, plus the weekend when there is something to show on it.
  const onWeekend = (from: number) => days.some((d) => d >= addDays(monday(d), from))
  const width = onWeekend(6) ? 7 : onWeekend(5) ? 6 : 5
  const columns = { gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }
  const weeks: string[] = []
  for (let w = monday(days[0]); w <= days[days.length - 1]; w = addDays(w, 7)) weeks.push(w)
  const cells = weeks.flatMap((w) => Array.from({ length: width }, (_, i) => addDays(w, i)))
  const cell = 'flex min-h-12 flex-col items-center justify-center rounded-control px-1 py-1 text-center'
  // The month sits beside the number, or under it when the column is narrow, without making the row taller.
  const number = 'flex flex-wrap items-baseline justify-center gap-x-1 leading-5'

  const choose = (date: string) => {
    setChosen(date)
    // On a small phone the times sit under the main button. This brings them up.
    requestAnimationFrame(() => times.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }))
  }

  const today = options.filter((o) => o.date === day)
  const free = today.filter((o) => o.free)
  const taken = today.length - free.length
  const parts = PARTS.map((part) => ({ part, list: free.filter((o) => partOf(o.start) === part) })).filter((p) => p.list.length)

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-label font-medium">{tx('Día', 'Day')}</legend>
        <div aria-hidden="true" className="mb-1 grid gap-2 text-center text-label text-soft capitalize" style={columns}>{cells.slice(0, width).map((d) => <span key={d}>{dayName(d, lang)}</span>)}</div>
        <div className="grid gap-2" style={columns}>
          {cells.map((date, i) => {
            const left = open(date)
            const month = (i === 0 || cells[i - 1].slice(0, 7) !== date.slice(0, 7)) && <span className="text-meta font-normal">{shortMonth(date, lang)}</span>
            if (!days.includes(date)) return <span key={date} aria-hidden="true" className={`${cell} text-faint tabular-nums`}><span className={number}>{dayNumber(date)}{month}</span></span>
            const count = left ? tx(left === 1 ? '1 hora' : `${left} horas`, left === 1 ? '1 time' : `${left} times`) : tx('Lleno', 'Full')
            // Most days say nothing. One that is about to fill, or already did, says so.
            const note = left === 0 ? tx('Lleno', 'Full') : left === 1 ? tx('Queda 1', '1 left') : null
            return (
              <label key={date} className={`tile ${cell} min-h-12! gap-0! px-1! py-1!`}>
                <input type="radio" className="sr-only" name={`${id}d`} disabled={!left} checked={date === day} onChange={() => choose(date)} aria-label={`${longDate(date, lang)}, ${count}`} />
                <span className={`${number} font-semibold tabular-nums`}>{dayNumber(date)}{month}</span>
                {note && <span className="text-meta font-normal whitespace-nowrap">{note}</span>}
              </label>
            )
          })}
        </div>
      </fieldset>
      <fieldset ref={times} aria-describedby={error ? `${id}e` : undefined}>
        <legend className="mb-3 text-title first-letter:uppercase">{longDate(day, lang)}</legend>
        <div key={day} className="fresh space-y-4">
          {parts.map(({ part, list }) => (
            <div key={part.from}>
              <p aria-hidden="true" className="mb-1.5 text-label text-soft">{pick(part.name)}</p>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2 sm:grid-cols-2">
                {list.map((o) => (
                  <label key={o.slots[0].id} className="tile min-h-14! justify-center px-2!">
                    <input type="radio" className="sr-only" name={`${id}t`} checked={value?.id === o.slots[0].id} onChange={() => onChange(o)} aria-label={`${pick(part.name)}, ${clock(o.start)} – ${clock(o.end)}`} />
                    <Window start={o.start} end={o.end} />
                  </label>
                ))}
              </div>
            </div>
          ))}
          {free.length === 0 && <p className="font-semibold">{tx('Este día ya está lleno. Escoja otro día.', 'This day is now full. Choose another day.')}</p>}
          {taken > 0 && free.length > 0 && <p className="text-label text-soft">{taken === 1 ? tx('1 hora de este día ya está ocupada.', '1 time on this day is already taken.') : tx(`${taken} horas de este día ya están ocupadas.`, `${taken} times on this day are already taken.`)}</p>}
        </div>
        {error && <p id={`${id}e`} role="alert" className="mt-2 text-label font-medium text-bad">{error}</p>}
      </fieldset>
    </div>
  )
}
