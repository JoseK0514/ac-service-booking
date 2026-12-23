import type { ReactNode } from 'react'
import mark from '../assets/logo-mark.webp'
import { priceFor } from '../domain/pricing'
import { longDate, range } from '../domain/time'
import { whatsapp } from '../domain/contact'
import { LangSwitch, useLang } from '../lang'
import { useStore } from '../store'
import { LinkButton } from '../ui/controls'
import { Icon } from '../ui/Icon'
import { PriceTag } from '../ui/PriceTag'
import { unitCount } from '../ui/labels'

export function Header({ back }: { back?: string }) {
  const { tx } = useLang()
  return (
    <header className="on-dark bg-night text-white">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2">
        {back && <a href={`#${back}`} className="-ml-3 grid size-11 shrink-0 place-items-center rounded-control hover:bg-coal" aria-label={tx('Atrás', 'Back')}><Icon name="back" /></a>}
        <a href="#inicio" className="flex min-h-11 min-w-0 items-center"><img src={mark} alt={tx('JR Climate Solutions, inicio', 'JR Climate Solutions, home')} width={610} height={173} className="h-8 w-auto min-w-0 object-contain object-left" /></a>
        <div className="ml-auto"><LangSwitch /></div>
      </div>
    </header>
  )
}

export function Contact({ dark }: { dark?: boolean }) {
  const { state } = useStore()
  const { tx } = useLang()
  if (!state.settings.phone) return null
  const look = dark ? 'dark' : 'secondary'
  return (
    <div className="flex flex-wrap gap-2 *:grow sm:*:grow-0">
      <LinkButton look={look} icon="chat" href={whatsapp(state.settings.phone)}>WhatsApp</LinkButton>
      <LinkButton look={look} icon="phone" href={`tel:${state.settings.phone}`}>{tx('Llamar', 'Call')}</LinkButton>
    </div>
  )
}

export function Summary() {
  const { draft, state } = useStore()
  const { tx, lang, pick } = useLang()
  const service = state.settings.services.find((s) => s.id === draft.service)
  if (!service) return null
  const slot = draft.slots[0]
  const town = state.settings.towns.find((t) => t.id === draft.town)
  return (
    <aside className="hidden self-start rounded-card bg-wash p-5 lg:block" aria-label={tx('Resumen', 'Summary')}>
      <p className="text-xl font-bold">{pick(service.name)}</p>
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
      <Header back={back} />
      <main className="mx-auto grid max-w-5xl gap-10 px-4 pb-32 pt-6 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0">
          <p className="text-soft">{tx(`Paso ${n} de 4`, `Step ${n} of 4`)}</p>
          <h1 tabIndex={-1} className="mb-6 text-3xl sm:text-4xl">{title}</h1>
          <div className="space-y-7">{children}</div>
          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white p-3 sm:static sm:mt-8 sm:border-0 sm:p-0 *:w-full sm:*:w-auto sm:*:min-w-56">{action}</div>
        </div>
        <Summary />
      </main>
    </>
  )
}
