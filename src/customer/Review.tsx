import { useState, type ReactNode } from 'react'
import { priceFor, samePrice } from '../domain/pricing'
import { replyDeadline } from '../domain/schedule'
import { longDate, moment, range } from '../domain/time'
import { useLang } from '../lang'
import { go, replace } from '../router'
import { useStore } from '../store'
import { Action, Button } from '../ui/controls'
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

  const Row = ({ label, to, children }: { label: string; to: string; children: ReactNode }) => (
    <div className="py-4 break-words">
      <dt className="text-label text-soft">{label}</dt>
      <dd className="flex items-start justify-between gap-4">
        <div className="min-w-0">{children}</div>
        <a href={`#${to}`} className="-my-2.5 flex min-h-11 items-center text-label font-medium text-blue underline-offset-4 hover:underline" aria-label={`${tx('Cambiar', 'Change')}: ${label}`}>{tx('Cambiar', 'Change')}</a>
      </dd>
    </div>
  )

  const by = replyDeadline(state, now)
  const note = tx(`Es una solicitud, todavía no está confirmada. Le contestamos a más tardar ${moment(by, now, 'es')}.`, `This is a request, not confirmed yet. We reply no later than ${moment(by, now, 'en')}.`)

  return (
    <Step n={4} back="datos" title={tx('Revise su solicitud', 'Review your request')} action={<Action note={note} disabled={changed} aria-busy={sending} onClick={send}>{sending ? tx('Enviando', 'Sending') : tx('Enviar solicitud', 'Send request')}</Action>}>
      <dl className="card divide-y divide-line px-4 sm:px-5">
        <Row label={tx('Servicio', 'Service')} to="inicio">
          <span className="font-semibold">{pick(service.name)}</span>
          {service.asksUnits && <span className="block">{tx('Unidades', 'Units')}: {unitCount(draft.units)}</span>}
          {draft.unitType && <span className="block">{pick(unitTypes[draft.unitType])}</span>}
        </Row>
        <Row label={tx('Llegada del técnico', 'Technician arrives')} to="hora">
          <span className="block font-semibold first-letter:uppercase">{longDate(slot.date, lang)}</span>
          {range(slot.start, slot.end)}
        </Row>
        <Row label={tx('Dirección y contacto', 'Address and contact')} to="datos">
          <span className="block font-semibold">{d.address}</span>
          {[d.area, state.settings.towns.find((t) => t.id === draft.town)?.name].filter(Boolean).join(', ')}
          {d.landmark && <span className="block">{d.landmark}</span>}
          {(d.floor || d.gate) && <span className="block">{[d.floor && pick(floors[d.floor]), d.gate && tx('Portón o control de acceso', 'Gate or access control')].filter(Boolean).join(', ')}</span>}
          <span className="mt-2 block">{d.name}, <span className="whitespace-nowrap tabular-nums">{d.phone}</span></span>
        </Row>
        <div className="py-4"><dt className="text-label text-soft">{tx('Precio', 'Price')}</dt><dd><PriceTag price={current} /></dd></div>
      </dl>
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
