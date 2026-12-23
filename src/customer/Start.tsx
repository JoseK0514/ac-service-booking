import { useId, useState } from 'react'
import logo from '../assets/logo-full.webp'
import { showPhone } from '../domain/contact'
import { hasPrice, priceFor, priceText } from '../domain/pricing'
import { LangSwitch, useLang } from '../lang'
import { go } from '../router'
import { useStore } from '../store'
import { Action, Choices } from '../ui/controls'
import { unitCount, unitTypes } from '../ui/labels'
import { PriceTag } from '../ui/PriceTag'
import { Contact, PrivacyLink } from './Shell'

export function Start() {
  const { tx, pick, lang } = useLang()
  const { state, draft, setDraft } = useStore()
  const [error, setError] = useState(false)
  const name = useId()
  const { services, towns, license, urgentHours, phone } = state.settings
  const shown = services.filter((s) => s.on)
  const chosen = shown.find((s) => s.id === draft.service)
  const somePrices = shown.some((s) => hasPrice(priceFor(s, 1, null)))
  const unpriced = shown.find((s) => !hasPrice(priceFor(s, 1, null)))
  const names = new Intl.ListFormat(tx('es', 'en')).format(towns.filter((t) => t.on).map((t) => t.name))

  const next = () => {
    if (!chosen) {
      setError(true)
      document.getElementById(`${name}0`)?.focus()
      return
    }
    // The town or the units may have changed the visit, so the time is asked again.
    setDraft({ slots: [], seenPrice: priceFor(chosen, draft.units, draft.town) })
    go('hora')
  }

  const talk = (
    <>
      <h2 className="text-xl">{tx('¿Prefiere hablar con nosotros?', 'Would you rather talk to us?')}</h2>
      <Contact />
      <div className="mt-2 text-soft">
        {names && <p>{tx('Visitamos', 'We visit')} {names}.</p>}
        {license && <p>{tx('Licencia', 'License')} {license}</p>}
        <PrivacyLink />
      </div>
    </>
  )

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(24rem,2fr)_3fr]">
      <header className="on-dark bg-night text-white">
        <div className="px-4 pb-7 pt-4 sm:px-8 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:px-10 lg:pb-10 lg:pt-8">
        <div className="flex items-start justify-between gap-3 lg:flex-col-reverse lg:gap-6">
          <img src={logo} alt="JR Climate Solutions, Air Conditioning, Veteran Owned Company" width={1283} height={465} className="w-full min-w-0 max-w-72 lg:max-w-md" />
          <div className="-mr-3 -mt-2 lg:-ml-3 lg:mr-0"><LangSwitch /></div>
        </div>
        <h1 id={`${name}t`} tabIndex={-1} className="mt-6 text-[min(2.25rem,11vw)] lg:mt-12 lg:text-5xl">{tx('¿Qué necesita?', 'What do you need?')}</h1>
        <p className="mt-3 max-w-sm text-lg leading-snug text-frost">{tx('Escoja el servicio y la hora. Le contestamos para confirmar.', 'Choose a service and a time. We reply to confirm.')}</p>
        <div className="mt-auto hidden pt-10 lg:block">{talk}</div>
        </div>
      </header>

      <main className="pb-32 sm:px-4 sm:pb-16 lg:px-10 lg:pt-8">
        {shown.length === 0 && <p className="px-4 pt-8 text-lg font-bold">{tx('Las solicitudes en línea están cerradas. Llámenos o escríbanos por WhatsApp.', 'Online requests are closed. Call us or write on WhatsApp.')}</p>}
        <div role="radiogroup" aria-labelledby={`${name}t`} aria-describedby={error && !chosen ? `${name}e` : undefined}>
          {shown.map((s, i) => {
            const on = s.id === draft.service
            const price = priceFor(s, on ? draft.units : 1, null)
            return (
              <div key={s.id} className={on ? 'on-dark bg-night text-white' : 'border-b border-line hover:bg-wash'}>
                <label className="flex items-start gap-4 px-4 py-5 sm:py-6 lg:px-6">
                  <span className="min-w-0 grow">
                    <span className="wide block text-[min(1.5rem,7vw)] leading-tight lg:text-3xl">{pick(s.name)}</span>
                    <span className="mt-1 block text-soft">{pick(s.about)}</span>
                    {hasPrice(price) && <span className="mt-2 block"><PriceTag price={price} /></span>}
                  </span>
                  <input id={`${name}${i}`} type="radio" name={name} className="radio mt-1" checked={on} onChange={() => setDraft({ service: s.id, units: 1, unitType: null, slots: [] })} />
                </label>
                {on && (
                  <div className="space-y-6 px-4 pb-7 pt-1 lg:px-6">
                    {s.asksUnits && <Choices legend={tx('¿Cuántas unidades?', 'How many units?')} items={[1, 2, 3, 4].map((n) => ({ value: n, label: unitCount(n) }))} value={draft.units} onChange={(units) => setDraft({ units })} className="grid grid-cols-4 *:justify-center" />}
                    <Choices optional legend={tx('Tipo de unidad', 'Type of unit')} items={(Object.keys(unitTypes) as (keyof typeof unitTypes)[]).map((v) => ({ value: v, label: pick(unitTypes[v]) }))} value={draft.unitType} onChange={(unitType) => setDraft({ unitType })} className="grid grid-cols-2 xl:grid-cols-[1fr_1fr_1.5fr_1fr]" />
                    {s.urgent && phone && (
                      <p>{tx('¿Es una emergencia o la unidad bota agua?', 'Is it an emergency, or is the unit leaking?')} <a href={`tel:${phone}`} className="font-bold underline decoration-2 underline-offset-4">{tx('Llame al', 'Call')}{' '}<span className="whitespace-nowrap">{showPhone(phone)}</span></a>{urgentHours && `, ${urgentHours}`}.</p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        {error && !chosen && <p id={`${name}e`} role="alert" className="px-4 pt-4 font-bold text-bad lg:px-6">{tx('Escoja un servicio para continuar.', 'Choose a service to continue.')}</p>}
        {unpriced && <p className="px-4 pt-5 text-soft lg:px-6">{somePrices ? tx('Si un servicio no muestra precio, le confirmamos el costo antes de la visita.', 'If a service shows no price, we confirm the cost before the visit.') : priceText(priceFor(unpriced, 1, null), lang).main}</p>}
        {shown.length > 0 && <div className="sm:px-4 lg:px-6"><Action onClick={next}>{tx('Escoger día y hora', 'Choose a day and time')}</Action></div>}
        <aside className="px-4 pt-10 lg:hidden">{talk}</aside>
      </main>
    </div>
  )
}
