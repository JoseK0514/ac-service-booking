import { useState } from 'react'
import { priceFor } from '../domain/pricing'
import { options, visitMinutes } from '../domain/schedule'
import { useLang } from '../lang'
import { go } from '../router'
import { useStore } from '../store'
import { Button, Choices, LinkButton, Notice } from '../ui/controls'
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

  return (
    <Step n={2} back="inicio" title={tx('¿Cuándo le conviene?', 'When works for you?')} action={<Button onClick={() => (picked ? go('datos') : setError(true))}>{tx('Continuar', 'Continue')}</Button>}>
      <Choices
        legend={tx('Pueblo', 'Town')}
        items={state.settings.towns.filter((t) => t.on).map((t) => ({ value: t.id, label: t.name }))}
        value={draft.town}
        onChange={(town) => { setError(false); setDraft({ town, slots: [], seenPrice: priceFor(service, draft.units, town) }) }}
        className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-2 sm:max-w-md"
        error={error && !draft.town ? tx('Escoja su pueblo.', 'Choose your town.') : undefined}
      />
      {draft.town && anyFree && (
        <>
          <p>{tx('El técnico llega dentro de la hora que escoja.', 'The technician arrives within the hour you choose.')}</p>
          <TimePicker key={draft.town} options={list} value={picked?.slots[0] ?? null} onChange={(o) => { setError(false); setDraft({ slots: o.slots }) }} error={error && !picked ? tx('Escoja una hora.', 'Choose a time.') : undefined} />
        </>
      )}
      {draft.town && !anyFree && <Notice>{tx('No hay horas disponibles para esta visita. Pida una llamada y buscamos una con usted.', 'No open times for this visit. Ask for a call and we will find one with you.')}</Notice>}
      {error && draft.town && !anyFree && <p role="alert" className="font-semibold text-bad">{tx('No hay una hora para continuar.', 'There is no time to continue with.')}</p>}
      <LinkButton look={draft.town && !anyFree ? 'primary' : 'quiet'} className={draft.town && !anyFree ? '' : '-ml-4'} href="#llamada">{anyFree ? tx('Ninguna me sirve', 'None of these work') : tx('Prefiero que me llamen', 'I’d rather get a call')}</LinkButton>
    </Step>
  )
}
