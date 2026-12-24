import { useId, useState } from 'react'
import logo from '../assets/logo-full.webp'
import { showPhone } from '../domain/contact'
import { hasPrice, priceFor } from '../domain/pricing'
import { useLang } from '../lang'
import { go } from '../router'
import { useStore } from '../store'
import { Action, Choices } from '../ui/controls'
import { unitCount, unitTypes } from '../ui/labels'
import { PriceTag } from '../ui/PriceTag'
import { ServiceArt } from '../ui/ServiceArt'
import { TopBar } from '../ui/TopBar'
import { Assistant } from './Assistant'
import { Legal } from './Privacy'
import { Contact } from './Shell'

export function Start() {
  const { tx, pick } = useLang()
  const { state, draft, setDraft } = useStore()
  const [error, setError] = useState(false)
  /** The drawing turns on only in answer to a tap, never when the page opens with a service already chosen. */
  const [touched, setTouched] = useState(false)
  const name = useId()
  const { services, license, urgentHours, phone } = state.settings
  const shown = services.filter((s) => s.on)
  const chosen = shown.find((s) => s.id === draft.service)

  const priced = shown.filter((s) => hasPrice(priceFor(s, 1))).length

  const next = () => {
    if (!chosen) {
      setError(true)
      document.getElementById(`${name}0`)?.focus()
      return
    }
    // The units may have changed the visit, so the time is asked again.
    setDraft({ slots: [], seenPrice: priceFor(chosen, draft.units) })
    go('hora')
  }

  return (
    <>
      <TopBar />
      <main className="mx-auto grid max-w-[60rem] grid-cols-[minmax(0,1fr)] gap-x-12 px-4 pt-6 pb-10 sm:pt-10 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-[auto_1fr]">
        <div className="enter">
          <h1 id={`${name}t`} tabIndex={-1} className="text-display">{tx('¿Qué necesita?', 'What do you need?')}</h1>
        </div>

        <section aria-label={tx('Llámenos o escríbanos', 'Call or message us')} className="enter mt-4 self-start lg:card lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:p-5">
          {license && <p className="mb-3">{tx('Licencia', 'License')} {license}.</p>}
          <h2 className="mb-2 hidden text-label font-medium lg:block">{tx('¿Prefiere hablar con nosotros?', 'Would you rather talk to us?')}</h2>
          <Contact stacked />
          <div className="mt-2 empty:hidden"><Assistant /></div>
        </section>

        <div className="mt-6">
          {shown.length === 0 && <p className="font-semibold">{tx('Las solicitudes en línea están cerradas. Llámenos o escríbanos por WhatsApp.', 'Online requests are closed. Call us or write on WhatsApp.')}</p>}
          <div role="radiogroup" aria-labelledby={`${name}t`} aria-describedby={error && !chosen ? `${name}e` : undefined} className="enter card divide-y divide-line">
            {shown.map((s, i) => {
              const on = s.id === draft.service
              const price = priceFor(s, on ? draft.units : 1)
              return (
                <div key={s.id} className={`overflow-clip transition-[background-color,box-shadow] duration-160 ease-snap first:rounded-t-[calc(var(--radius-card)-1px)] last:rounded-b-[calc(var(--radius-card)-1px)] has-[>label>input:focus-visible]:outline-3 has-[>label>input:focus-visible]:-outline-offset-3 has-[>label>input:focus-visible]:outline-blue ${on ? 'bg-tint shadow-[inset_0_0_0_2px_var(--color-blue)]' : ''}`}>
                  <label className={`flex items-center gap-4 px-4 py-4 transition-colors duration-160 ease-snap ${on ? '' : 'hover:bg-canvas active:bg-canvas'}`}>
                    <ServiceArt id={s.id} on={on} play={touched} className="size-14 max-[17rem]:hidden" />
                    <span className="min-w-0 grow">
                      <span className="block text-title">{pick(s.name)}</span>
                      <span className="block text-soft">{pick(s.about)}</span>
                      {hasPrice(price) && <span className="mt-1.5 block"><PriceTag price={price} /></span>}
                    </span>
                    <input id={`${name}${i}`} type="radio" name={name} className="radio outline-none!" checked={on} onChange={() => { setTouched(true); setDraft({ service: s.id, units: 1, unitType: null, slots: [] }) }} />
                  </label>
                  <div className="reveal" data-open={on} inert={!on}>
                    <div>
                      <div className="space-y-4 px-4 pt-1 pb-5">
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
          {priced < shown.length && <p className="pt-4 text-label text-soft">{priced ? tx('Si un servicio no muestra precio, se determina según la cotización.', 'If a service shows no price, it depends on the quote.') : tx('El precio se determina según la cotización.', 'The price depends on the quote.')}</p>}
          {shown.length > 0 && <Action onClick={next}>{tx('Escoger día y hora', 'Choose a day and time')}</Action>}
        </div>
      </main>
      <footer className="on-dark bg-night text-white">
        <div className="mx-auto max-w-[60rem] px-4 pt-8 pb-24 sm:pb-4">
          <img src={logo} alt="JR Climate Solutions, Air Conditioning, Veteran Owned Company" width={720} height={261} loading="lazy" className="w-52 max-w-full" />
          <div className="mt-6 border-t border-night-edge/40 pt-2"><Legal /></div>
        </div>
      </footer>
    </>
  )
}
