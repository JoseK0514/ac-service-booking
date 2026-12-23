import { useState } from 'react'
import { requestCall } from '../domain/bookings'
import { normalizePhone } from '../domain/contact'
import { priceFor } from '../domain/pricing'
import { useLang } from '../lang'
import { replace } from '../router'
import { useStore } from '../store'
import { Action, Choices, Field } from '../ui/controls'
import { Header } from './Shell'

export function Call() {
  const { tx, lang, pick } = useLang()
  const { state, draft, clearDraft, setDraft, run } = useStore()
  const [best, setBest] = useState<string | null>(null)
  const [tried, setTried] = useState(false)
  const d = draft.details
  const service = state.settings.services.find((s) => s.id === draft.service)
  const send = () => {
    setTried(true)
    const job = d.name.trim() && normalizePhone(d.phone) && run((s, t) => requestCall(s, { key: draft.key, lang, name: d.name, phone: d.phone, service: draft.service, units: draft.units, unitType: draft.unitType, town: draft.town ?? '', bestTime: best ?? '', price: service ? priceFor(service, draft.units, draft.town) : null }, t))
    if (!job) return
    clearDraft()
    replace(`visita-${job.code}`)
  }
  return (
    <>
      <Header narrow back={service ? 'hora' : 'inicio'} />
      <main className="mx-auto max-w-2xl px-4 pb-32 pt-6 sm:pt-10">
        <h1 tabIndex={-1} className="text-[min(1.875rem,9vw)] sm:text-4xl">{tx('Le llamamos', 'We’ll call you')}</h1>
        <p className="mb-7 mt-2">{service && <><strong>{pick(service.name)}.</strong> </>}{tx('Buscamos una hora con usted. La llamada no reserva una visita.', 'We will find a time with you. The call does not reserve a visit.')}</p>
        <form noValidate className="max-w-xl space-y-7" onSubmit={(e) => { e.preventDefault(); send() }}>
          <div className="joined">
          <Field label={tx('Nombre', 'Name')} autoComplete="name" value={d.name} onChange={(e) => setDraft({ details: { ...d, name: e.target.value } })} error={tried && !d.name.trim() ? tx('Escriba su nombre.', 'Enter your name.') : ''} />
          <Field label={tx('Teléfono', 'Phone')} type="tel" autoComplete="tel" value={d.phone} onChange={(e) => setDraft({ details: { ...d, phone: e.target.value } })} error={tried && !normalizePhone(d.phone) ? tx('Escriba un teléfono de 10 números, como 787-555-0100.', 'Enter a 10-digit phone number, such as 787-555-0100.') : ''} />
          </div>
          <Choices optional legend={tx('Mejor hora para llamar', 'Best time to call')} items={[{ value: 'morning', label: tx('Mañana', 'Morning') }, { value: 'afternoon', label: tx('Tarde', 'Afternoon') }]} value={best} onChange={setBest} />
          <Action type="submit">{tx('Pedir la llamada', 'Request the call')}</Action>
        </form>
      </main>
    </>
  )
}
