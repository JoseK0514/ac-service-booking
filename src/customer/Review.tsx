import type { ReactNode } from 'react'
import { submit } from '../domain/bookings'
import { priceFor, samePrice } from '../domain/pricing'
import { replyDeadline } from '../domain/schedule'
import { longDate, moment, range } from '../domain/time'
import { useLang } from '../lang'
import { replace } from '../router'
import { useStore } from '../store'
import { Button, Notice } from '../ui/controls'
import { floors, unitCount, unitTypes } from '../ui/labels'
import { PriceTag } from '../ui/PriceTag'
import { Step } from './Shell'

export function Review() {
  const { tx, lang, pick } = useLang()
  const { state, now, draft, setDraft, clearDraft, run } = useStore()
  const service = state.settings.services.find((s) => s.id === draft.service)!
  const slot = draft.slots[0]
  const d = draft.details
  const current = priceFor(service, draft.units, draft.town)
  const changed = !samePrice(current, draft.seenPrice!)

  const send = () => {
    const job = run((s, t) => submit(s, { ...d, lang, key: draft.key, service: service.id, town: draft.town!, units: draft.units, unitType: draft.unitType, slots: draft.slots, seenPrice: draft.seenPrice! }, t))
    if (!job) return
    clearDraft()
    replace(`visita-${job.code}`)
  }

  const Row = ({ label, to, children }: { label: string; to: string; children: ReactNode }) => (
    <div className="border-b border-line py-4 break-words">
      <dt className="text-sm text-soft">{label}</dt>
      <dd className="flex items-start justify-between gap-4">
        <div className="min-w-0">{children}</div>
        <a href={`#${to}`} className="-my-2 flex min-h-11 items-center font-semibold text-blue underline underline-offset-4" aria-label={`${tx('Cambiar', 'Change')}: ${label}`}>{tx('Cambiar', 'Change')}</a>
      </dd>
    </div>
  )

  return (
    <Step n={4} back="datos" title={tx('Revise su solicitud', 'Review your request')} action={<Button disabled={changed} onClick={send}>{tx('Enviar solicitud', 'Send request')}</Button>}>
      <dl className="border-t border-line">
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
          <span className="mt-2 block">{d.name}, {d.phone}</span>
        </Row>
        <div className="border-b border-line py-4"><dt className="text-sm text-soft">{tx('Precio', 'Price')}</dt><dd><PriceTag large price={current} /></dd></div>
      </dl>
      {changed && (
        <Notice tone="warn">
          <p className="mb-3 font-semibold">{tx('El precio cambió mientras llenaba la solicitud. Este es el precio actual.', 'The price changed while you filled out the request. This is the current price.')}</p>
          <Button look="secondary" onClick={() => setDraft({ seenPrice: current })}>{tx('Aceptar este precio', 'Accept this price')}</Button>
        </Notice>
      )}
      <p>{tx(`Esto es una solicitud. Le contestamos a más tardar ${moment(replyDeadline(state, now), now, 'es')} para confirmar.`, `This is a request. We reply no later than ${moment(replyDeadline(state, now), now, 'en')} to confirm.`)}</p>
      <p className="text-soft">{tx('Usamos su teléfono y dirección solo para esta visita.', 'We use your phone and address only for this visit.')}</p>
    </Step>
  )
}
