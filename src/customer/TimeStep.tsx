import { useRef, useState } from 'react'
import { priceFor } from '../domain/pricing'
import { options, visitMinutes } from '../domain/schedule'
import { useLang } from '../lang'
import { go } from '../router'
import { useStore } from '../store'
import { Action, Choices, LinkButton } from '../ui/controls'
import { TimePicker } from '../ui/TimePicker'
import { Step } from './Shell'

export function TimeStep() {
  const { tx } = useLang()
  const { state, now, draft, setDraft } = useStore()
  const [error, setError] = useState(false)
  const service = state.settings.services.find((s) => s.id === draft.service)!
  const list = draft.town ? options(state, { town: draft.town, minutes: visitMinutes(service, draft.units), now }) : []
  const picked = list.find((o) => o.free && o.slots[0].id === draft.slots[0]?.id)
  const anyFree = list.some((o) => o.free)
  const form = useRef<HTMLDivElement>(null)
  const next = () => {
    if (picked) return go('datos')
    setError(true)
    // Takes them to the question they skipped.
    requestAnimationFrame(() => {
      const missing = form.current?.querySelector<HTMLElement>('fieldset[aria-describedby]')
      missing?.querySelector<HTMLElement>('input:not(:disabled)')?.focus({ preventScroll: true })
      missing?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    })
  }

  return (
    <Step n={2} back="inicio" title={tx('¿Cuándo le conviene?', 'When works for you?')} action={<Action onClick={next}>{tx('Continuar', 'Continue')}</Action>}>
      <div ref={form} className="space-y-6">
      <Choices
        legend={tx('Pueblo', 'Town')}
        items={state.settings.towns.filter((t) => t.on).map((t) => ({ value: t.id, label: t.name }))}
        value={draft.town}
        onChange={(town) => { setError(false); setDraft({ town, slots: [], seenPrice: priceFor(service, draft.units, town) }) }}
        className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] *:justify-center"
        error={error && !draft.town ? tx('Escoja su pueblo para ver las horas.', 'Choose your town to see the times.') : undefined}
      />
      {draft.town && anyFree && (
        <>
          <p className="text-soft">{tx('El técnico llega dentro de la hora que escoja.', 'The technician arrives within the hour you choose.')}</p>
          <TimePicker key={draft.town} options={list} value={picked?.slots[0] ?? null} onChange={(o) => { setError(false); setDraft({ slots: o.slots }) }} error={error && !picked ? tx('Escoja una hora de llegada para continuar.', 'Choose an arrival time to continue.') : undefined} />
        </>
      )}
      {draft.town && !anyFree && <p className="font-semibold">{tx('No hay horas disponibles para esta visita. Pida una llamada y buscamos una con usted.', 'No open times for this visit. Ask for a call and we will find one with you.')}</p>}
      {error && draft.town && !anyFree && <p role="alert" className="text-label font-medium text-bad">{tx('No hay una hora para continuar.', 'There is no time to continue with.')}</p>}
      </div>
      <LinkButton look={draft.town && !anyFree ? 'primary' : 'quiet'} href="#llamada">{anyFree ? tx('Ninguna me sirve', 'None of these work') : tx('Prefiero que me llamen', 'I’d rather get a call')}</LinkButton>
    </Step>
  )
}
