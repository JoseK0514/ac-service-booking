import { useState } from 'react'
import { priceFor, samePrice } from '../domain/pricing'
import { replyDeadline } from '../domain/schedule'
import { longDate, moment, range } from '../domain/time'
import { useLang } from '../lang'
import { go, replace } from '../router'
import { useStore } from '../store'
import { Action, Button, Fact, Facts } from '../ui/controls'
import { DayTile } from '../ui/DayTile'
import { floors, unitCount, unitTypes } from '../ui/labels'
import { PriceTag } from '../ui/PriceTag'
import { CallInstead, PrivacyLink, Step } from './Shell'

export function Review() {
  const { tx, lang, pick } = useLang()
  const { state, now, draft, setDraft, clearDraft, act, sending } = useStore()
  const service = state.settings.services.find((s) => s.id === draft.service)!
  const slot = draft.slots[0]
  const d = draft.details
  const current = priceFor(service, draft.units, draft.town)
  const [refused, setRefused] = useState(false)
  const changed = !samePrice(current, draft.seenPrice!)

  const send = async () => {
    setRefused(false)
    const sent = await act({ action: 'submit', key: draft.key, lang, service: service.id, town: draft.town!, units: draft.units, unitType: draft.unitType, opening: slot.id, details: d, seenPrice: draft.seenPrice!, trap: draft.trap ?? '' })
    if (sent.ok) {
      clearDraft()
      replace(`visita-${sent.code}`)
    } else if (sent.problem === 'taken') {
      setDraft({ slots: [] })
      go('hora')
    } else if (sent.problem === 'refused') setRefused(true)
  }

  const change = (to: string, label: string) => <a href={`#${to}`} className="-my-2.5 flex min-h-11 items-center font-medium text-blue underline-offset-4 hover:underline" aria-label={`${tx('Cambiar', 'Change')}: ${label}`}>{tx('Cambiar', 'Change')}</a>

  const by = replyDeadline(state, now)
  const note = tx(`Es una solicitud, todavía no está confirmada. Le contestamos a más tardar ${moment(by, now, 'es')}.`, `This is a request, not confirmed yet. We reply no later than ${moment(by, now, 'en')}.`)

  return (
    <Step n={4} back="datos" title={tx('Revise su solicitud', 'Review your request')} action={<Action note={note} disabled={changed} busy={sending} doing={tx('Enviando', 'Sending')} onClick={send}>{tx('Enviar solicitud', 'Send request')}</Action>}>
      <div className="card">
        <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
          <DayTile date={slot.date} look="asked" big />
          <p className="min-w-0 grow basis-36"><span className="block text-h2 first-letter:uppercase">{longDate(slot.date, lang)}</span><span className="block tabular-nums">{range(slot.start, slot.end)}</span><span className="block text-soft">{tx('El técnico llega dentro de esta hora.', 'The technician arrives within this hour.')}</span></p>
          {change('hora', tx('Día y hora', 'Day and time'))}
        </div>
        <Facts className="border-t border-line px-4 sm:px-5">
          <Fact label={tx('Servicio', 'Service')} action={change('inicio', tx('Servicio', 'Service'))}>
            {pick(service.name)}
            {(service.asksUnits || draft.unitType) && <span className="block text-soft">{[service.asksUnits && `${tx('Unidades', 'Units')}: ${unitCount(draft.units)}`, draft.unitType && pick(unitTypes[draft.unitType])].filter(Boolean).join(', ')}</span>}
          </Fact>
          <Fact label={tx('Dirección', 'Address')} action={change('datos', tx('Dirección y contacto', 'Address and contact'))}>
            {d.address}
            <span className="block text-soft">{[d.area, state.settings.towns.find((t) => t.id === draft.town)?.name].filter(Boolean).join(', ')}</span>
            {(d.landmark || d.floor || d.gate) && <span className="block text-soft">{[d.landmark, d.floor && pick(floors[d.floor]), d.gate && tx('Portón o control de acceso', 'Gate or access control')].filter(Boolean).join(', ')}</span>}
          </Fact>
          <Fact label={tx('Contacto', 'Contact')}>{d.name}<span className="block whitespace-nowrap text-soft tabular-nums">{d.phone}</span></Fact>
          <Fact label={tx('Precio', 'Price')}><PriceTag price={current} /></Fact>
        </Facts>
      </div>
      {changed && (
        <section role="alert">
          <p className="mb-3 font-semibold">{tx('El precio cambió mientras llenaba la solicitud. Este es el precio actual.', 'The price changed while you filled out the request. This is the current price.')}</p>
          <Button onClick={() => setDraft({ seenPrice: current })}>{tx('Aceptar este precio', 'Accept this price')}</Button>
        </section>
      )}
      <div className="text-label text-soft">
        <p>{tx('Usamos su teléfono y dirección solo para esta visita.', 'We use your phone and address only for this visit.')}</p>
        <PrivacyLink />
      </div>
      {refused && <CallInstead />}
    </Step>
  )
}
