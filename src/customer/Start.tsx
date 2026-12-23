import { useId, useState } from 'react'
import logo from '../assets/logo-full.webp'
import { showPhone } from '../domain/contact'
import { hasPrice, priceFor, priceText } from '../domain/pricing'
import { useLang } from '../lang'
import { go } from '../router'
import { useStore } from '../store'
import { Action, Choices } from '../ui/controls'
import { unitCount, unitTypes } from '../ui/labels'
import { PriceTag } from '../ui/PriceTag'
import { TopBar } from '../ui/TopBar'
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

  return (
    <>
      <TopBar />
      <main className="mx-auto grid max-w-[60rem] grid-cols-[minmax(0,1fr)] gap-x-12 px-4 pt-6 pb-10 sm:pt-10 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-[auto_1fr]">
        <div>
          <h1 id={`${name}t`} tabIndex={-1}>{tx('¿Qué necesita?', 'What do you need?')}</h1>
          <p className="mt-1.5 text-soft">{tx('Escoja el servicio y la hora. Le contestamos para confirmar.', 'Choose a service and a time. We reply to confirm.')}</p>
        </div>

        <section aria-label={tx('Quiénes somos', 'About us')} className="mt-4 self-start lg:card lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:p-5">
          <div className="mb-3 text-label lg:mb-4 lg:space-y-1 lg:text-body max-lg:*:inline">
            {names && <p>{tx('Visitamos', 'We visit')} {names}. </p>}
            <p>{tx('Negocio de un veterano.', 'Veteran-owned company.')} </p>
            {license && <p>{tx('Licencia', 'License')} {license}.</p>}
          </div>
          <h2 className="mb-2 hidden text-label font-medium lg:block">{tx('¿Prefiere hablar con nosotros?', 'Would you rather talk to us?')}</h2>
          <Contact stacked />
        </section>

        <div className="mt-6">
          {shown.length === 0 && <p className="font-semibold">{tx('Las solicitudes en línea están cerradas. Llámenos o escríbanos por WhatsApp.', 'Online requests are closed. Call us or write on WhatsApp.')}</p>}
          <div role="radiogroup" aria-labelledby={`${name}t`} aria-describedby={error && !chosen ? `${name}e` : undefined} className="space-y-3">
            {shown.map((s, i) => {
              const on = s.id === draft.service
              const price = priceFor(s, on ? draft.units : 1, null)
              return (
                <div key={s.id} className={`card overflow-clip transition-[border-color,box-shadow] duration-160 ease-snap has-[>label>input:focus-visible]:outline-3 has-[>label>input:focus-visible]:outline-offset-2 has-[>label>input:focus-visible]:outline-blue ${on ? 'border-blue! shadow-[0_0_0_1px_var(--color-blue)]!' : 'hover:border-edge'}`}>
                  <label className={`flex items-start gap-3.5 px-4 py-3.5 transition-colors duration-160 ease-snap ${on ? 'bg-tint' : 'active:bg-canvas'}`}>
                    <input id={`${name}${i}`} type="radio" name={name} className="radio mt-0.5 outline-none!" checked={on} onChange={() => setDraft({ service: s.id, units: 1, unitType: null, slots: [] })} />
                    <span className="min-w-0 grow">
                      <span className="block text-title">{pick(s.name)}</span>
                      <span className="block text-soft">{pick(s.about)}</span>
                      {hasPrice(price) && <span className="mt-1.5 block"><PriceTag price={price} /></span>}
                    </span>
                  </label>
                  <div className="reveal" data-open={on} inert={!on}>
                    <div>
                      <div className="space-y-4 border-t border-line p-4">
                        {s.asksUnits && <Choices legend={tx('¿Cuántas unidades?', 'How many units?')} items={[1, 2, 3, 4].map((n) => ({ value: n, label: unitCount(n) }))} value={on ? draft.units : null} onChange={(units) => setDraft({ units })} className="grid grid-cols-4 *:justify-center" />}
                        <Choices optional legend={tx('Tipo de unidad', 'Type of unit')} items={(Object.keys(unitTypes) as (keyof typeof unitTypes)[]).map((v) => ({ value: v, label: pick(unitTypes[v]) }))} value={on ? draft.unitType : null} onChange={(unitType) => setDraft({ unitType })} className="grid grid-cols-2 *:justify-center *:px-2! sm:grid-cols-[1fr_1fr_1.6fr_1fr]" />
                        {s.urgent && phone && (
                          <p className="text-label">{tx('¿Es una emergencia o la unidad bota agua?', 'Is it an emergency, or is the unit leaking?')} <a href={`tel:${phone}`} className="font-medium text-blue underline underline-offset-4">{tx('Llame al', 'Call')}{' '}<span className="whitespace-nowrap">{showPhone(phone)}</span></a>{urgentHours && `, ${urgentHours}`}.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {error && !chosen && <p id={`${name}e`} role="alert" className="pt-3 font-medium text-bad">{tx('Escoja un servicio para continuar.', 'Choose a service to continue.')}</p>}
          {unpriced && <p className="pt-4 text-label text-soft">{somePrices ? tx('Si un servicio no muestra precio, le confirmamos el costo antes de la visita.', 'If a service shows no price, we confirm the cost before the visit.') : priceText(priceFor(unpriced, 1, null), lang).main}</p>}
          {shown.length > 0 && <Action onClick={next}>{tx('Escoger día y hora', 'Choose a day and time')}</Action>}
        </div>
      </main>
      <footer className="on-dark bg-night text-white">
        <div className="mx-auto flex max-w-[60rem] flex-wrap items-center justify-between gap-x-12 gap-y-4 px-4 pt-8 pb-28 sm:pb-8">
          <img src={logo} alt="JR Climate Solutions, Air Conditioning, Veteran Owned Company" width={720} height={261} loading="lazy" className="w-52 max-w-full" />
          <PrivacyLink />
        </div>
      </footer>
    </>
  )
}
