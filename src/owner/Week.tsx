import { useState } from 'react'
import { copyWeek, newCode, publishWeek } from '../domain/bookings'
import { holderOf } from '../domain/schedule'
import { addDays, at, clock, dateOf, longDate, monday, range, shortDate } from '../domain/time'
import type { Slot } from '../domain/types'
import { useLang } from '../lang'
import { useStore } from '../store'
import { Button, Choices, Notice, Sheet, Tag } from '../ui/controls'
import { Icon } from '../ui/Icon'
import { nextStep } from '../ui/labels'
import { TimePicker } from '../ui/TimePicker'
import { useJobText } from './JobRow'
import { QuickAdd } from './QuickAdd'

export function Week({ onOpen }: { onOpen: (id: string) => void }) {
  const { tx, lang, pick } = useLang()
  const { state, now, update, notify } = useStore()
  const text = useJobText()
  const thisWeek = monday(dateOf(now))
  const [week, setWeek] = useState(thisWeek)
  const [adding, setAdding] = useState<Slot | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)
  const draft = state.drafts[week]
  const end = addDays(week, 7)
  const inWeek = state.published.filter((s) => s.date >= week && s.date < end)
  const shown = draft ?? inWeek
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i)).filter((d) => state.settings.workDays.includes(new Date(d).getUTCDay()) || shown.some((s) => s.date === d)).filter((d) => d >= dateOf(now))
  const town = (id: string) => state.settings.towns.find((t) => t.id === id)?.name ?? ''
  const setDraft = (slots: Slot[] | null) => update((s) => {
    const { [week]: _, ...drafts } = s.drafts
    return { ...s, drafts: slots ? { ...drafts, [week]: slots } : drafts }
  })

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-2">
        <h1 tabIndex={-1} className="text-3xl sm:text-4xl">{shortDate(week, lang).replace(/^\S+\s/, '')} – {shortDate(addDays(week, 6), lang).replace(/^\S+\s/, '')}</h1>
        <div className="flex">
          <button className="grid size-12 place-items-center rounded-control hover:bg-wash disabled:text-line" disabled={week <= thisWeek} aria-label={tx('Semana anterior', 'Previous week')} onClick={() => setWeek(addDays(week, -7))}><Icon name="back" /></button>
          <button className="grid size-12 place-items-center rounded-control hover:bg-wash" aria-label={tx('Semana siguiente', 'Next week')} onClick={() => setWeek(end)}><Icon name="next" /></button>
        </div>
      </div>

      {draft ? (
        <Notice tone="warn" className="mb-6">
          <p className="font-semibold">{tx('Borrador. Los clientes todavía ven la semana anterior a estos cambios.', 'Draft. Customers still see the week without these changes.')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={() => setPreview(true)}>{tx('Ver como cliente y publicar', 'Preview and publish')}</Button>
            <Button look="secondary" onClick={() => update((s) => copyWeek(s, addDays(week, -7), week))}>{tx('Copiar la semana pasada', 'Copy last week')}</Button>
            <Button look="secondary" onClick={() => setDraft(null)}>{tx('Descartar', 'Discard')}</Button>
          </div>
        </Notice>
      ) : (
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button look="secondary" onClick={() => setDraft(inWeek)}>{tx('Editar horario', 'Edit hours')}</Button>
          <p className="text-soft">{tx('Toca una hora abierta para bloquearla o añadir una visita.', 'Tap an open time to block it or add a visit.')}</p>
        </div>
      )}

      <div className="space-y-7">
        {days.map((date) => {
          const slots = shown.filter((s) => s.date === date).sort((a, b) => a.start - b.start)
          return (
            <section key={date}>
              <h2 className="flex items-center justify-between border-b border-line pb-2 text-lg">
                <span className="first-letter:uppercase">{longDate(date, lang)}{date === dateOf(now) && <span className="font-normal text-soft"> ({tx('hoy', 'today')})</span>}</span>
                {draft && date >= dateOf(now) && <button className="min-h-11 px-2 text-base font-semibold text-blue underline underline-offset-4" onClick={() => setDay(date)}>{tx('Cambiar', 'Change')}</button>}
              </h2>
              {slots.length === 0 && <p className="py-3 text-soft">{state.closed.includes(date) ? tx('Feriado, cerrado', 'Holiday, closed') : tx('Cerrado', 'Closed')}</p>}
              <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {slots.map((s) => {
                  const job = holderOf(state, s)
                  const past = at(s.date, s.end) <= now
                  const step = job && nextStep(job, now)
                  const busy = job?.status !== 'blocked'
                  return (
                    <li key={s.id}>
                      <button disabled={(past && !job) || (!!draft && !job)} className={`flex min-h-16 w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-control border px-4 py-2 text-left disabled:cursor-default ${job ? (busy ? 'border-transparent bg-coal text-white on-dark hover:bg-night' : 'border-transparent bg-wash text-soft hover:text-ink') : past ? 'border-line text-soft' : 'border-edge enabled:hover:border-ink'}`} onClick={() => (job ? onOpen(job.id) : setAdding(s))}>
                        <span className="min-w-0 max-w-full grow">
                          <span className="block font-bold tabular-nums">{range(s.start, s.end)}</span>
                          <span className={`block truncate ${job && busy ? 'text-frost' : 'text-soft'}`}>{job && busy ? `${text(job).title}, ${town(s.town)}` : town(s.town)}</span>
                        </span>
                        {step && <Tag tone={busy ? step.tone : 'plain'}>{pick(step.text)}</Tag>}
                        {!job && !past && <span className="text-sm font-semibold text-good">{tx('Abierta', 'Open')}</span>}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      {adding && <QuickAdd slot={adding} onClose={() => setAdding(null)} />}
      {day && draft && <DaySheet date={day} slots={draft.filter((s) => s.date === day)} onClose={() => setDay(null)} onSave={(slots) => { setDraft([...draft.filter((s) => s.date !== day), ...slots]); setDay(null) }} />}
      {preview && draft && <Preview week={week} draft={draft} onClose={() => setPreview(false)} onPublish={() => { update((s, t) => publishWeek(s, week, t)); setPreview(false); notify(tx('Semana publicada.', 'Week published.')) }} />}
    </>
  )
}

function DaySheet({ date, slots, onClose, onSave }: { date: string; slots: Slot[]; onClose: () => void; onSave: (slots: Slot[]) => void }) {
  const { tx, lang } = useLang()
  const { state } = useStore()
  const towns = state.settings.towns.filter((t) => t.on)
  const [list, setList] = useState(slots)
  const starts = Array.from({ length: (state.settings.closing - 420) / 60 }, (_, i) => 420 + i * 60)
  const has = (start: number) => list.find((s) => s.start < start + 60 && start < s.end)
  const locked = (s?: Slot) => !!s && !!holderOf(state, s)
  const toggle = (start: number) => {
    const slot = has(start)
    if (locked(slot)) return
    // A new time takes the town already set for that half of the day.
    const half = list.find((s) => s.start < 720 === start < 720)
    setList(slot ? list.filter((s) => s !== slot) : [...list, { id: newCode(8), date, town: half?.town ?? towns[0].id, start, end: start + 60 }])
  }
  const setTown = (morning: boolean, town: string) => setList(list.map((s) => (s.start < 720 === morning && !locked(s) ? { ...s, town } : s)))
  const tight = [...list].sort((a, b) => a.start - b.start).some((s, i, all) => i > 0 && s.start - all[i - 1].start < 60 + state.settings.travel)

  return (
    <Sheet title={longDate(date, lang)} onClose={onClose} footer={<><Button look="secondary" onClick={() => setList(list.filter(locked))}>{tx('Cerrar el día', 'Close the day')}</Button><Button onClick={() => onSave(list)}>{tx('Guardar borrador', 'Save draft')}</Button></>}>
      <div className="space-y-6">
        {[true, false].map((morning) => {
          const half = list.filter((s) => s.start < 720 === morning)
          return (
            <section key={String(morning)} className="space-y-3">
              <h3 className="text-lg">{morning ? tx('Mañana', 'Morning') : tx('Tarde', 'Afternoon')}</h3>
              {half.length > 0 && <Choices hideLegend legend={tx('Pueblo', 'Town')} items={towns.map((t) => ({ value: t.id, label: t.name }))} value={half.find((s) => !locked(s))?.town ?? half[0].town} onChange={(t) => setTown(morning, t)} />}
              <div className="grid grid-cols-2 gap-2">
                {starts.filter((s) => s < 720 === morning).map((start) => {
                  const slot = has(start)
                  return (
                    <label key={start} className="tile">
                      <input type="checkbox" className="size-5 shrink-0 accent-blue" checked={!!slot} disabled={locked(slot)} onChange={() => toggle(start)} />
                      <span className="tabular-nums">{range(start, start + 60)}{locked(slot) && <span className="block text-sm">{tx('Ocupada', 'Taken')}</span>}</span>
                    </label>
                  )
                })}
              </div>
            </section>
          )
        })}
        {tight && <Notice tone="warn">{tx(`Hay horas muy seguidas. Una visita de 60 minutos más ${state.settings.travel} de viaje necesita ${(60 + state.settings.travel) / 60} horas entre comienzos.`, `Some times are too close. A 60-minute visit plus ${state.settings.travel} of travel needs ${(60 + state.settings.travel) / 60} hours between starts.`)}</Notice>}
        <p className="text-soft">{tx('Cada hora recibe una visita.', 'Each time takes one visit.')} {tx('Cierre', 'Closing')}: {clock(state.settings.closing)}.</p>
      </div>
    </Sheet>
  )
}

function Preview({ week, draft, onClose, onPublish }: { week: string; draft: Slot[]; onClose: () => void; onPublish: () => void }) {
  const { tx } = useLang()
  const { state, now } = useStore()
  const towns = state.settings.towns.filter((t) => t.on)
  const [town, setTown] = useState(towns[0]?.id)
  const after = publishWeek({ ...state, drafts: { [week]: draft } }, week, now)
  const open = after.published.filter((s) => s.date >= week && s.date < addDays(week, 7) && s.town === town && at(s.date, s.start) > now).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
  return (
    <Sheet title={tx('Lo que verán los clientes', 'What customers will see')} onClose={onClose} footer={<><Button look="secondary" onClick={onClose}>{tx('Seguir editando', 'Keep editing')}</Button><Button onClick={onPublish}>{tx('Publicar semana', 'Publish week')}</Button></>}>
      <div className="space-y-5">
        <Choices legend={tx('Pueblo', 'Town')} items={towns.map((t) => ({ value: t.id, label: t.name }))} value={town} onChange={setTown} />
        {open.length ? <TimePicker key={town} options={open.map((s) => ({ slots: [s], date: s.date, start: s.start, end: s.end, free: !holderOf(state, s) }))} value={null} onChange={() => {}} /> : <Notice>{tx('No hay horas en este pueblo esta semana.', 'No times in this town this week.')}</Notice>}
        <p className="text-soft">{tx('Las visitas confirmadas y los horarios guardados no cambian.', 'Confirmed visits and held times don’t change.')}</p>
      </div>
    </Sheet>
  )
}
