import { useState } from 'react'
import { normalizePhone } from '../domain/contact'
import { useLang } from '../lang'
import { replace } from '../router'
import { useStore } from '../store'
import { Action, Choices, Field, PhoneField } from '../ui/controls'
import { TopBar } from '../ui/TopBar'
import { PrivacyLink } from './Privacy'
import { CallInstead, Trap } from './Shell'

export function Call() {
  const { tx, lang, pick } = useLang()
  const { state, draft, clearDraft, setDraft, act, sending } = useStore()
  const [best, setBest] = useState<string | null>(null)
  const [tried, setTried] = useState(false)
  const [refused, setRefused] = useState(false)
  const d = draft.details
  const service = state.settings.services.find((s) => s.on && s.id === draft.service)
  const send = async () => {
    setTried(true)
    if (!d.name.trim() || !normalizePhone(d.phone)) return
    setRefused(false)
    const sent = await act({ action: 'call', key: draft.key, lang, name: d.name, phone: d.phone, service: service?.id ?? null, units: draft.units, unitType: draft.unitType, bestTime: best ?? '', trap: draft.trap ?? '' })
    if (!sent.ok) return setRefused(sent.problem === 'refused')
    clearDraft()
    replace(`visita-${sent.code}`)
  }
  return (
    <>
      <TopBar back={service ? 'hora' : 'inicio'} />
      <main className="mx-auto max-w-[37.5rem] px-4 pt-6 pb-32 sm:pt-10">
        <h1 tabIndex={-1} className="enter">{tx('Le llamamos', 'We’ll call you')}</h1>
        <p className="enter mt-1.5 mb-6 text-soft">{service && <><strong className="font-semibold text-ink">{pick(service.name)}.</strong> </>}{tx('Buscamos una hora con usted. La llamada no reserva una visita.', 'We will find a time with you. The call does not reserve a visit.')}</p>
        <form noValidate className="space-y-6" onSubmit={(e) => { e.preventDefault(); send() }}>
          <div className="enter space-y-4">
          <Field label={tx('Nombre', 'Name')} autoComplete="name" value={d.name} onChange={(e) => setDraft({ details: { ...d, name: e.target.value } })} error={tried && !d.name.trim() ? tx('Escriba su nombre.', 'Enter your name.') : ''} />
          <PhoneField label={tx('Teléfono', 'Phone')} autoComplete="tel" value={d.phone} onValue={(phone) => setDraft({ details: { ...d, phone } })} error={tried && !normalizePhone(d.phone) ? tx('Escriba un teléfono de 10 números, como 787-555-0100.', 'Enter a 10-digit phone number, such as 787-555-0100.') : ''} />
          </div>
          <Choices optional legend={tx('Mejor hora para llamar', 'Best time to call')} items={[{ value: 'morning', label: tx('Mañana', 'Morning') }, { value: 'afternoon', label: tx('Tarde', 'Afternoon') }]} value={best} onChange={setBest} className="grid grid-cols-2 *:justify-center" />
          <Trap />
          <PrivacyLink />
          {refused && <CallInstead />}
          <Action type="submit" busy={sending} doing={tx('Enviando', 'Sending')}>{tx('Pedir la llamada', 'Request the call')}</Action>
        </form>
      </main>
    </>
  )
}
