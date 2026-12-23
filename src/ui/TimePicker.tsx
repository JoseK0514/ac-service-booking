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
  const months = [...new Set(days.map((d) => d.slice(0, 7)))]
  const [chosen, setChosen] = useState<string | null>(null)
  const firstOpen = options.find((o) => o.free)?.date ?? days[0]
  const day = [chosen, value?.date, firstOpen].find((d) => d && days.includes(d))
  const open = (date: string) => options.filter((o) => o.date === date && o.free).length
  if (!day) return null

  return (
    <div className="space-y-5">
      <fieldset className="min-w-0">
        <legend className="mb-2 font-bold">{tx('Día', 'Day')}</legend>
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0 md:flex-wrap md:overflow-visible">
          {months.map((month) => (
            <div key={month} className="shrink-0 md:shrink">
              <p aria-hidden="true" className="sticky left-0 mb-1.5 w-fit text-soft first-letter:uppercase">{monthName(`${month}-01`, lang)}</p>
              <div className="joined flex md:flex-wrap">
                {days.filter((d) => d.startsWith(month)).map((date) => (
                  <label key={date} className="tile min-w-17 shrink-0 flex-col justify-center gap-0! px-2!">
                    <input type="radio" className="sr-only" name={`${id}d`} checked={date === day} onChange={() => setChosen(date)} aria-label={`${longDate(date, lang)}, ${open(date) ? tx(`${open(date)} disponibles`, `${open(date)} open`) : tx('lleno', 'full')}`} />
                    <span className="capitalize">{dayName(date, lang)}</span>
                    <span className={`wide text-2xl leading-tight tabular-nums ${open(date) ? '' : 'text-soft line-through'}`}>{dayNumber(date)}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </fieldset>
      <fieldset aria-describedby={error ? `${id}e` : undefined}>
        <legend className="mb-2 font-bold first-letter:uppercase">{longDate(day, lang)}</legend>
        <div className="joined grid sm:grid-cols-2">
          {options.filter((o) => o.date === day).map((o) => (
            <label key={o.slots[0].id} className="tile min-h-15!">
              <input type="radio" className="sr-only" name={`${id}t`} disabled={!o.free} checked={value?.id === o.slots[0].id} onChange={() => onChange(o)} />
              <span className={`text-lg tabular-nums ${o.free ? 'wide' : 'line-through'}`}>{range(o.start, o.end)}</span>
              {!o.free && <span className="ml-auto">{tx('Ocupado', 'Taken')}</span>}
            </label>
          ))}
        </div>
        {error && <p id={`${id}e`} className="mt-2 font-semibold text-bad">{error}</p>}
      </fieldset>
    </div>
  )
}
