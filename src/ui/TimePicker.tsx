import { useId, useState } from 'react'
import type { Option } from '../domain/schedule'
import { dayName, dayNumber, longDate, monthName, range } from '../domain/time'
import type { Slot } from '../domain/types'
import { useLang } from '../lang'

/**
 * A strip of days, then that day's arrival windows.
 * Structure from the Time Slot Picker by klyv-ui on 21st.dev, rebuilt on native radios:
 * https://21st.dev/@klyv-ui/components/time-slot-picker
 */
export function TimePicker({ options, value, onChange, error }: { options: Option[]; value: Slot | null; onChange: (option: Option) => void; error?: string }) {
  const { lang, tx } = useLang()
  const id = useId()
  const days = [...new Set(options.map((o) => o.date))]
  const [chosen, setChosen] = useState<string | null>(null)
  const firstOpen = options.find((o) => o.free)?.date ?? days[0]
  const day = [chosen, value?.date, firstOpen].find((d) => d && days.includes(d))
  const open = (date: string) => options.filter((o) => o.date === date && o.free).length
  if (!day) return null

  return (
    <div className="space-y-5">
      <fieldset className="min-w-0">
        <legend className="mb-1.5 font-semibold">{tx('Día', 'Day')}</legend>
        <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-3 pt-1 md:flex-wrap md:overflow-visible">
          {days.map((date) => (
            <label key={date} className="tile min-w-19 shrink-0 snap-start flex-col justify-center gap-0! px-2!">
              <input type="radio" className="sr-only" name={`${id}d`} checked={date === day} onChange={() => setChosen(date)} aria-label={`${longDate(date, lang)}, ${open(date) ? tx(`${open(date)} disponibles`, `${open(date)} open`) : tx('lleno', 'full')}`} />
              <span className="text-sm capitalize">{dayName(date, lang)}</span>
              <span className="text-2xl font-bold leading-tight tabular-nums">{dayNumber(date)}</span>
              <span className="text-sm text-soft">{open(date) ? monthName(date, lang) : tx('lleno', 'full')}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset aria-describedby={error ? `${id}e` : undefined}>
        <legend className="mb-1.5 font-semibold first-letter:uppercase">{longDate(day, lang)}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {options.filter((o) => o.date === day).map((o) => (
            <label key={o.slots[0].id} className="tile min-h-14!">
              <input type="radio" className="sr-only" name={`${id}t`} disabled={!o.free} checked={value?.id === o.slots[0].id} onChange={() => onChange(o)} />
              <span className={`text-lg font-semibold tabular-nums ${o.free ? '' : 'line-through'}`}>{range(o.start, o.end)}</span>
              {!o.free && <span className="ml-auto text-sm">{tx('Ocupado', 'Taken')}</span>}
            </label>
          ))}
        </div>
        {error && <p id={`${id}e`} className="mt-1.5 text-sm font-semibold text-bad">{error}</p>}
      </fieldset>
    </div>
  )
}
