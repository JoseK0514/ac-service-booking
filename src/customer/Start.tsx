import { useId, useState } from 'react'
import logo from '../assets/logo-full.webp'
import { hasPrice, priceFor, priceText } from '../domain/pricing'
import { LangSwitch, useLang } from '../lang'
import { go } from '../router'
import { useStore } from '../store'
import { Button, Choices, Notice } from '../ui/controls'
import { unitCount, unitTypes } from '../ui/labels'
import { PriceTag } from '../ui/PriceTag'
import { Contact } from './Shell'

export function Start() {
  const { tx, pick, lang } = useLang()
  const { state, draft, setDraft } = useStore()
  const [error, setError] = useState(false)
  const name = useId()
  const { services, towns, license, urgentHours } = state.settings
  const shown = services.filter((s) => s.on)
  const chosen = shown.find((s) => s.id === draft.service)
  const somePrices = shown.some((s) => hasPrice(priceFor(s, 1, null)))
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
      <header className="on-dark bg-night text-white">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 px-4 pb-7 pt-4 md:items-center md:gap-x-12 md:pb-12 md:pt-8">
          <img src={logo} alt="JR Climate Solutions, Air Conditioning, Veteran Owned Company" width={1283} height={465} className="w-full max-w-72 md:row-span-2 md:max-w-128" />
          <div className="-mr-3 -mt-2 justify-self-end md:self-start"><LangSwitch /></div>
          <div className="col-span-2 mt-5 md:col-span-1 md:col-start-2 md:mt-0 md:max-w-sm md:self-start">
            <h1 tabIndex={-1} className="text-3xl sm:text-5xl">{tx('Pida su visita', 'Request a visit')}</h1>
            <p className="mt-2 text-lg leading-snug text-frost">{tx('Escoja el servicio y la hora. Le contestamos para confirmar.', 'Choose a service and a time. We reply to confirm.')}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-x-12 gap-y-10 px-4 pb-32 pt-7 sm:pb-16 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
        <fieldset aria-describedby={error && !chosen ? `${name}e` : undefined}>
          <legend className="mb-4 text-2xl font-bold sm:text-3xl">{tx('¿Qué necesita?', 'What do you need?')}</legend>
          {shown.length === 0 && <Notice>{tx('Las solicitudes en línea están cerradas. Llámenos o escríbanos por WhatsApp.', 'Online requests are closed. Call us or write on WhatsApp.')}</Notice>}
          <div className="grid grid-cols-1 gap-3">
            {shown.map((s, i) => {
              const on = s.id === draft.service
              const price = priceFor(s, on ? draft.units : 1, null)
              return (
                <div key={s.id} className={`rounded-control border ${on ? 'border-blue bg-blue-wash shadow-[inset_0_0_0_1px_var(--color-blue)]' : 'border-edge hover:border-ink'}`}>
                  <label className="flex gap-3 p-4 sm:p-5">
                    <input id={`${name}${i}`} type="radio" name={name} className="mt-1 size-5 shrink-0 accent-blue" checked={on} onChange={() => setDraft({ service: s.id, units: 1, unitType: null, slots: [] })} />
                    <span className="min-w-0">
                      <span className="block text-xl font-bold leading-tight">{pick(s.name)}</span>
                      <span className="mt-1 block text-soft">{pick(s.about)}</span>
                      {(hasPrice(price) || somePrices) && <span className="mt-2 block"><PriceTag price={price} /></span>}
                    </span>
                  </label>
                  {on && (
                    <div className="space-y-5 px-4 pb-5 sm:px-5">
                      {s.asksUnits && <Choices legend={tx('¿Cuántas unidades?', 'How many units?')} items={[1, 2, 3, 4].map((n) => ({ value: n, label: unitCount(n) }))} value={draft.units} onChange={(units) => setDraft({ units })} className="grid grid-cols-4 gap-2 *:justify-center" />}
                      <Choices optional legend={tx('Tipo de unidad', 'Type of unit')} items={(Object.keys(unitTypes) as (keyof typeof unitTypes)[]).map((v) => ({ value: v, label: pick(unitTypes[v]) }))} value={draft.unitType} onChange={(unitType) => setDraft({ unitType })} />
                      {s.urgent && state.settings.phone && (
                        <Notice tone="warn">
                          <p className="font-semibold">{tx('¿Emergencia o unidad botando agua? Llame o escriba por WhatsApp.', 'Emergency or a leaking unit? Call or write on WhatsApp.')}</p>
                          {urgentHours && <p className="mb-3">{tx('Horario', 'Hours')}: {urgentHours}</p>}
                          <Contact />
                        </Notice>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </fieldset>
        {error && !chosen && <p id={`${name}e`} role="alert" className="mt-3 font-semibold text-bad">{tx('Escoja un servicio para continuar.', 'Choose a service to continue.')}</p>}

        {shown.length > 0 && (
          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white p-3 sm:static sm:mt-8 sm:border-0 sm:p-0">
            <Button className="w-full sm:w-auto sm:min-w-56" onClick={next}>{tx('Escoger día y hora', 'Choose a day and time')}</Button>
          </div>
        )}
        </div>
        <aside className="space-y-4 self-start border-t border-line pt-7 lg:border-0 lg:pt-1">
          <h2 className="text-xl">{tx('¿Prefiere hablar con nosotros?', 'Would you rather talk to us?')}</h2>
          <Contact />
          <div className="text-soft">
            {names && <p>{tx('Visitamos', 'We visit')} {names}.</p>}
            {!somePrices && shown.length > 0 && <p>{priceText(priceFor(shown[0], 1, null), lang).main}</p>}
            {license && <p>{tx('Licencia', 'License')} {license}</p>}
          </div>
        </aside>
      </main>
    </>
  )
}
