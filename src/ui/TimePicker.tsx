import { useId, useState } from 'react'
import type { Option } from '../domain/schedule'
import { addDays, dayName, dayNumber, longDate, monday, range, shortMonth } from '../domain/time'
import type { Slot } from '../domain/types'
import { useLang } from '../lang'

/**
 * A small calendar, then that day's arrival windows. Each day says how many times are left, so nobody has to try them one by one.
 * Days first, times after: from the Time Slot Picker by klyv-ui on 21st.dev, rebuilt on native radios:
 * https://21st.dev/@klyv-ui/components/time-slot-picker
 */
export function TimePicker({ options, value, onChange, error }: { options: Option[]; value: Slot | null; onChange: (option: Option) => void; error?: string }) {
  const { lang, tx } = useLang()
  const id = useId()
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
  const cell = 'flex min-h-14 flex-col items-center justify-center rounded-control px-1 py-1.5 text-center'

  return (
    <div className="space-y-6">
      <fieldset className="@container">
        <legend className="mb-2 text-label font-medium">{tx('Día', 'Day')}</legend>
        <div aria-hidden="true" className="mb-1 grid gap-2 text-center text-label text-soft capitalize" style={columns}>{cells.slice(0, width).map((d) => <span key={d}>{dayName(d, lang)}</span>)}</div>
        <div className="grid gap-2" style={columns}>
          {cells.map((date, i) => {
            const free = open(date)
            const month = (i === 0 || cells[i - 1].slice(0, 7) !== date.slice(0, 7)) && <span className="text-label font-normal"> {shortMonth(date, lang)}</span>
            if (!days.includes(date)) return <span key={date} aria-hidden="true" className={`${cell} text-faint tabular-nums`}><span>{dayNumber(date)}{month}</span></span>
            const left = free ? tx(free === 1 ? '1 hora' : `${free} horas`, free === 1 ? '1 time' : `${free} times`) : tx('Lleno', 'Full')
            return (
              <label key={date} className={`tile ${cell} min-h-14! gap-0! px-1! py-1.5!`}>
                <input type="radio" className="sr-only" name={`${id}d`} disabled={!free} checked={date === day} onChange={() => setChosen(date)} aria-label={`${longDate(date, lang)}, ${left}`} />
                <span className="font-semibold tabular-nums">{dayNumber(date)}{month}</span>
                <span className={`text-meta font-normal ${width > 5 ? '@max-[26rem]:sr-only' : '@max-[17rem]:sr-only'}`}>{left}</span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <fieldset aria-describedby={error ? `${id}e` : undefined}>
        <legend className="mb-2 text-label font-medium first-letter:uppercase">{longDate(day, lang)}</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8.5rem,100%),1fr))] gap-2 sm:grid-cols-2">
          {options.filter((o) => o.date === day).map((o) => (
            <label key={o.slots[0].id} className="tile justify-center px-2!">
              <input type="radio" className="sr-only" name={`${id}t`} disabled={!o.free} checked={value?.id === o.slots[0].id} onChange={() => onChange(o)} />
              <span className="text-center tabular-nums"><span className={o.free ? 'font-medium' : 'line-through'}>{range(o.start, o.end)}</span>{!o.free && <span className="block text-meta">{tx('Ocupado', 'Taken')}</span>}</span>
            </label>
          ))}
        </div>
        {error && <p id={`${id}e`} role="alert" className="mt-2 text-label font-medium text-bad">{error}</p>}
      </fieldset>
    </div>
  )
}
