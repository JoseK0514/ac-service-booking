import { useEffect, useState, type ReactNode } from 'react'
import { useLang } from '../lang'
import { Brand, TopBar } from './TopBar'

// What stands on the page while its data is on the way: the outline of what is coming, in the same place and size.

const Bone = ({ className }: { className: string }) => <div aria-hidden="true" className={`bone ${className}`} />

/** Says what is happening. The words show only when the signal is slow, and a screen reader hears them at once. */
function Wait({ children, slow }: { children: string; slow: string }) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setLate(true), 4000)
    return () => clearTimeout(id)
  }, [])
  return (
    <>
      <p role="status" className="sr-only">{children}</p>
      {late && <p role="status" className="enter mt-6 text-soft">{slow}</p>}
    </>
  )
}

const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`card p-4 ${className}`}>{children}</div>
/** A name and what goes under it, as tall as the real lines. `long` text takes a second line on a phone. */
const Lines = ({ long }: { long?: boolean }) => <><Bone className="my-1 h-4.5 w-40 max-w-full" /><Bone className="mt-2 mb-1 h-4 w-64 max-w-full" />{long && <Bone className="mt-2 mb-1 h-4 w-32 sm:hidden" />}</>

/** The customer's page. The first page keeps its title, because it never changes. */
export function CustomerLoading({ kind }: { kind: 'start' | 'step' | 'visit' }) {
  const { tx } = useLang()
  const wait = (
    <Wait slow={tx('La señal está lenta. Seguimos buscando.', 'The signal is slow. Still looking.')}>
      {kind === 'visit' ? tx('Buscando su visita', 'Looking for your visit') : tx('Buscando las horas disponibles', 'Looking for open times')}
    </Wait>
  )
  if (kind === 'start')
    return (
      <>
        <TopBar />
        <main className="mx-auto grid max-w-[60rem] grid-cols-[minmax(0,1fr)] gap-x-12 px-4 pt-6 pb-10 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div>
            <h1>{tx('¿Qué necesita?', 'What do you need?')}</h1>
            <p className="mt-1.5 text-soft">{tx('Escoja el servicio y la hora. Le contestamos para confirmar.', 'Choose a service and a time. We reply to confirm.')}</p>
          </div>
          <div className="late mt-4 grid grid-cols-2 gap-2 self-start lg:card lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:grid-cols-1 lg:p-5"><Bone className="h-12" /><Bone className="h-12" /></div>
          <div className="late mt-6 space-y-3">
            {[0, 1, 2, 3].map((i) => <Card key={i} className="py-3.5!"><Lines long={i < 2} /></Card>)}
            {wait}
          </div>
        </main>
      </>
    )
  return (
    <>
      <TopBar />
      <main className="late mx-auto max-w-[37.5rem] px-4 pt-6 sm:pt-10">
        {kind === 'visit' ? (
          <>
            <Card className="sm:p-6"><Bone className="mb-4 h-23.5 w-full" /><Bone className="h-8 w-72 max-w-full" /><Bone className="mt-3 h-4 w-full" /><Bone className="mt-8 h-[3px] w-full" /></Card>
            <Bone className="mt-8 h-6 w-56 max-w-full" /><Bone className="mt-2.5 h-4 w-32" />
            <Card className="mt-8 space-y-6"><div><Lines /></div><div><Lines /></div></Card>
          </>
        ) : (
          <><Bone className="h-[3px] w-full" /><Bone className="mt-6 h-8 w-64 max-w-full" /><Bone className="mt-6 h-4 w-72 max-w-full" /><div className="mt-14 grid grid-cols-5 gap-2">{Array.from({ length: 15 }, (_, i) => <Bone key={i} className="h-14" />)}</div></>
        )}
        {wait}
      </main>
    </>
  )
}

const INSIDE = 'jr-inside'
/** Remembers on this device whether the owner was signed in, only to draw the right outline while waiting. */
export const setInside = (on: boolean) => {
  try { if (on) localStorage.setItem(INSIDE, '1'); else localStorage.removeItem(INSIDE) } catch { /* storage is off */ }
}
const wasInside = () => { try { return !!localStorage.getItem(INSIDE) } catch { return false } }

/** The owner's schedule, or the dark door for someone who still has to sign in. */
export function OwnerLoading({ door }: { door?: boolean }) {
  const { tx } = useLang()
  const [inside] = useState(wasInside)
  const wait = <Wait slow={tx('La señal está lenta. Seguimos intentando.', 'The signal is slow. Still trying.')}>{tx('Abriendo tu agenda', 'Opening your schedule')}</Wait>
  if (door || !inside)
    return (
      <main className="on-dark grid min-h-dvh place-content-center justify-items-center bg-night px-4 text-white">
        <div className="late working px-1 pb-5"><Brand /></div>
        {wait}
      </main>
    )
  return (
    <>
      <TopBar wide home="hoy" />
      <div className="md:grid md:grid-cols-[13.5rem_minmax(0,1fr)]">
        <div className="fixed inset-x-0 bottom-0 h-16 border-t border-line bg-white md:static md:h-auto md:min-h-dvh md:border-t-0 md:border-r" />
        <main className="late w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 lg:px-12">
          <Bone className="h-8 w-72 max-w-full" /><Bone className="mt-3 h-4 w-44" />
          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <Card className="self-start lg:col-start-2"><Bone className="h-4 w-28" /><Bone className="mt-3 h-8 w-52" /><Bone className="mt-4 h-5 w-36" /><Bone className="mt-6 h-12 w-full" /></Card>
            <Card className="space-y-7 self-start lg:col-start-1 lg:row-start-1"><div><Lines /></div><div><Lines /></div><div><Lines /></div></Card>
          </div>
          {wait}
        </main>
      </div>
    </>
  )
}
