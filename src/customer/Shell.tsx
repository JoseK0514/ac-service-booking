import { useEffect, useState, type ReactNode } from 'react'
import { priceFor } from '../domain/pricing'
import { longDate, range } from '../domain/time'
import { showPhone, whatsapp } from '../domain/contact'
import { useLang } from '../lang'
import { useStore } from '../store'
import { LinkButton } from '../ui/controls'
import { DayTile } from '../ui/DayTile'
import { PriceTag } from '../ui/PriceTag'
import { ServiceArt } from '../ui/ServiceArt'
import { TopBar } from '../ui/TopBar'
import { unitCount } from '../ui/labels'

/** One thin line that fills up. The words next to it say the same. */
export const Track = ({ done, of }: { done: number; of: number }) => (
  <div aria-hidden="true" className="h-[3px] overflow-clip rounded-full bg-line"><div className="h-full w-full rounded-full bg-blue transition-[translate] duration-300 ease-snap" style={{ translate: `${(done / of) * 100 - 100}%` }} /></div>
)

/** Each step is a new page, so the line starts where the last one left it. */
let reached = 1
function StepTrack({ n }: { n: number }) {
  const [done, setDone] = useState(reached)
  useEffect(() => {
    reached = n
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setDone(n)))
    return () => cancelAnimationFrame(id)
  }, [n])
  return <Track done={done} of={4} />
}

/** The phone number itself, so people can read it, call it or copy it. */
export function Contact({ stacked }: { stacked?: boolean }) {
  const { state } = useStore()
  const { tx } = useLang()
  const { phone } = state.settings
  if (!phone) return null
  return (
    <div className={`grid grid-cols-[repeat(auto-fit,minmax(min(9.5rem,100%),1fr))] gap-2 ${stacked ? 'lg:grid-cols-1' : 'max-w-md'}`}>
      <LinkButton icon="phone" className="whitespace-nowrap tabular-nums" href={`tel:${phone}`} aria-label={`${tx('Llamar al', 'Call')} ${showPhone(phone)}`}>{showPhone(phone)}</LinkButton>
      <LinkButton icon="whatsapp" href={whatsapp(phone)}>WhatsApp</LinkButton>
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
    <section role="alert">
      <p className="font-semibold text-bad">{tx('Su solicitud no se envió.', 'Your request was not sent.')}</p>
      <p className="mb-3">{tx('Nos llegaron muchas solicitudes en poco tiempo. Llámenos o escríbanos y le damos una hora.', 'Many requests came in at once. Call or write to us and we will give you a time.')}</p>
      <Contact />
    </section>
  )
}

export function PrivacyLink() {
  const { tx } = useLang()
  return <a href="#privacidad" className="inline-flex min-h-11 items-center text-meta text-soft underline underline-offset-4 hover:text-ink in-[.on-dark]:hover:text-white">{tx('Política de privacidad', 'Privacy policy')}</a>
}

/** The small line that closes a page. */
export function Legal() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 text-meta text-soft">
      <p>© {new Date().getFullYear()} JR Climate Solutions</p>
      <PrivacyLink />
    </div>
  )
}

function Summary() {
  const { draft, state } = useStore()
  const { tx, lang, pick } = useLang()
  const service = state.settings.services.find((s) => s.id === draft.service)
  if (!service) return null
  const slot = draft.slots[0]
  return (
    <aside className="card sticky top-6 hidden self-start p-5 lg:block" aria-label={tx('Resumen', 'Summary')}>
      <div className="flex items-center gap-3">
        <ServiceArt id={service.id} className="size-12" />
        <div className="min-w-0"><p className="text-title">{pick(service.name)}</p>{service.asksUnits && <p className="text-soft">{tx('Unidades', 'Units')}: {unitCount(draft.units)}</p>}</div>
      </div>
      {slot && (
        <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
          <DayTile date={slot.date} look="asked" />
          <div className="min-w-0"><p className="tabular-nums"><span className="block font-semibold first-letter:uppercase">{longDate(slot.date, lang)}</span>{range(slot.start, slot.end)}</p></div>
        </div>
      )}
      <div className="mt-4 border-t border-line pt-4 text-soft"><PriceTag price={draft.seenPrice ?? priceFor(service, draft.units)} /></div>
    </aside>
  )
}

/** The last step is itself a summary, so it goes without the one on the side. */
export function Step({ n, title, back, children, action }: { n: number; title: string; back: string; children: ReactNode; action: ReactNode }) {
  const { tx } = useLang()
  const last = n === 4
  return (
    <>
      <TopBar back={back} />
      <main className={`mx-auto px-4 pt-6 pb-36 sm:pt-10 sm:pb-16 ${last ? 'max-w-[37.5rem]' : 'grid max-w-[60rem] gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]'}`}>
        <div className="min-w-0">
          <p className="mb-2 text-label text-soft">{tx(`Paso ${n} de 4`, `Step ${n} of 4`)}</p>
          <StepTrack n={n} />
          <h1 tabIndex={-1} className="enter mt-5 mb-6">{title}</h1>
          <div className="enter space-y-6">{children}</div>
          {action}
        </div>
        {!last && <Summary />}
      </main>
    </>
  )
}
