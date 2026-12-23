import type { ReactNode } from 'react'
import mark from '../assets/logo-mark.webp'
import { priceFor } from '../domain/pricing'
import { longDate, range } from '../domain/time'
import { showPhone, whatsapp } from '../domain/contact'
import { LangSwitch, useLang } from '../lang'
import { useStore } from '../store'
import { LinkButton } from '../ui/controls'
import { Icon } from '../ui/Icon'
import { PriceTag } from '../ui/PriceTag'
import { unitCount } from '../ui/labels'

/** Slanted bars, like the stripes in the logo. */
export const Bars = ({ done, of }: { done: number; of: number }) => (
  <div aria-hidden="true" className="flex gap-1.5 pl-0.5">{Array.from({ length: of }, (_, i) => <span key={i} className={`h-1.5 grow -skew-x-[24deg] ${i < done ? 'bg-ice' : 'bg-coal'}`} />)}</div>
)

export function Header({ back, narrow, step }: { back?: string; narrow?: boolean; step?: number }) {
  const { tx } = useLang()
  return (
    <header className="on-dark bg-night text-white">
      <div className={`mx-auto px-4 ${narrow ? 'max-w-2xl' : 'max-w-5xl'}`}>
        <div className="flex items-center gap-2 py-2">
          {back && <a href={`#${back}`} className="-ml-3 grid size-11 shrink-0 place-items-center hover:bg-coal" aria-label={tx('Atrás', 'Back')}><Icon name="back" /></a>}
          <a href="#inicio" className="flex min-h-11 min-w-0 items-center"><img src={mark} alt={tx('JR Climate Solutions, inicio', 'JR Climate Solutions, home')} width={610} height={173} className="h-8 w-auto min-w-0 object-contain object-left" /></a>
          <div className="-mr-3 ml-auto"><LangSwitch /></div>
        </div>
        {step && <div className="pb-3"><Bars done={step} of={4} /></div>}
      </div>
    </header>
  )
}

/** The phone number itself, so people can read it, call it or copy it. */
export function Contact() {
  const { state } = useStore()
  const { tx } = useLang()
  const { phone } = state.settings
  if (!phone) return null
  return (
    <div className="flex flex-wrap items-center gap-x-7">
      <a href={`tel:${phone}`} aria-label={`${tx('Llamar al', 'Call')} ${showPhone(phone)}`} className="wide inline-flex min-h-13 items-center whitespace-nowrap text-[min(1.5rem,8vw)] tabular-nums hover:underline hover:decoration-4 hover:underline-offset-[0.25em]">{showPhone(phone)}</a>
      <LinkButton icon="chat" href={whatsapp(phone)}>WhatsApp</LinkButton>
    </div>
  )
}

/** Programs that fill every field give themselves away here. People never see or reach it. */
export function Trap() {
  const { draft, setDraft } = useStore()
  return (
    <div aria-hidden="true" className="absolute -left-[999rem]">
      <label>No escriba aquí / Leave this empty<input name="extra-line" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" value={draft.trap ?? ''} onChange={(e) => setDraft({ trap: e.target.value })} /></label>
    </div>
  )
}

/** Stays on screen when the server refused a new request. */
export function CallInstead() {
  const { tx } = useLang()
  return (
    <section role="alert" className="border-t-2 border-bad pt-4">
      <p className="text-lg font-bold text-bad">{tx('Su solicitud no se envió.', 'Your request was not sent.')}</p>
      <p>{tx('Nos llegaron muchas solicitudes en poco tiempo. Llámenos o escríbanos y le damos una hora.', 'Many requests came in at once. Call or write to us and we will give you a time.')}</p>
      <Contact />
    </section>
  )
}

export function PrivacyLink() {
  const { tx } = useLang()
  return <a href="#privacidad" className="inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-[0.35em] hover:decoration-4">{tx('Cómo cuidamos sus datos', 'How we handle your information')}</a>
}

export function Summary() {
  const { draft, state } = useStore()
  const { tx, lang, pick } = useLang()
  const service = state.settings.services.find((s) => s.id === draft.service)
  if (!service) return null
  const slot = draft.slots[0]
  const town = state.settings.towns.find((t) => t.id === draft.town)
  return (
    <aside className="hidden self-start border-t-2 border-ink pt-4 lg:block" aria-label={tx('Resumen', 'Summary')}>
      <p className="wide text-xl">{pick(service.name)}</p>
      {service.asksUnits && <p className="text-soft">{tx('Unidades', 'Units')}: {unitCount(draft.units)}</p>}
      {town && <p className="mt-3">{town.name}</p>}
      {slot && <p><span className="block first-letter:uppercase">{longDate(slot.date, lang)}</span>{range(slot.start, slot.end)}</p>}
      <div className="mt-4 border-t border-line pt-4"><PriceTag price={draft.seenPrice ?? priceFor(service, draft.units, draft.town)} /></div>
    </aside>
  )
}

export function Step({ n, title, back, children, action }: { n: number; title: string; back: string; children: ReactNode; action: ReactNode }) {
  const { tx } = useLang()
  return (
    <>
      <Header back={back} step={n} />
      <main className="mx-auto grid max-w-5xl gap-10 px-4 pb-32 pt-6 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0">
          <p className="text-soft">{tx(`Paso ${n} de 4`, `Step ${n} of 4`)}</p>
          <h1 tabIndex={-1} className="mb-6 mt-1 text-[min(1.875rem,9vw)] sm:text-4xl">{title}</h1>
          <div className="space-y-7">{children}</div>
          {action}
        </div>
        <Summary />
      </main>
    </>
  )
}
