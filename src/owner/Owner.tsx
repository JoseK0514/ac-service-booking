import { Fragment, useState } from 'react'
import { dateOf, dayNumber } from '../domain/time'
import { useLang } from '../lang'
import { useOwnerStore } from '../store'
import { Icon, type IconName } from '../ui/Icon'
import { TopBar } from '../ui/TopBar'
import { Invoices } from './Invoices'
import { JobSheet } from './JobSheet'
import { Jobs } from './Jobs'
import { QuickAdd } from './QuickAdd'
import { SettingsPage } from './SettingsPage'
import { Today } from './Today'
import { Week } from './Week'

export function Owner({ route: address }: { route: string }) {
  // #proxima opens the week on the next one.
  const route = address === 'proxima' ? 'semana' : address
  const { tx } = useLang()
  const { state, now } = useOwnerStore()
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const waiting = state.jobs.filter((j) => ['requested', 'late', 'call'].includes(j.status) || j.proposal?.by === 'customer').length
  const tabs: [string, IconName, string][] = [
    ['hoy', 'day', tx('Hoy', 'Today')],
    ['semana', 'week', tx('Semana', 'Week')],
    ['trabajos', 'jobs', tx('Trabajos', 'Jobs')],
    ['facturas', 'bill', tx('Facturas', 'Invoices')],
    ['ajustes', 'settings', tx('Ajustes', 'Settings')],
  ]
  return (
    <>
      <TopBar wide home="hoy" tools={<a href="#ajustes" aria-label={tx('Ajustes', 'Settings')} aria-current={route === 'ajustes' ? 'page' : undefined} className="press grid size-11 place-items-center rounded-control hover:bg-night-field aria-[current]:bg-night-field md:hidden"><Icon name="settings" className="size-6" /></a>} />
      <div className="md:grid md:grid-cols-[13.5rem_minmax(0,1fr)]">
      <nav aria-label={tx('Principal', 'Main')} className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-ink/8 bg-white/92 px-1 pb-[env(safe-area-inset-bottom)] text-[min(0.8125rem,3.4vw)] backdrop-blur-lg md:sticky md:top-0 md:h-dvh md:grid-cols-1 md:content-start md:gap-1 md:self-start md:border-t-0 md:border-r md:border-line md:bg-white md:p-4 md:text-body">
        {tabs.map(([to, icon, label], i) => (
          <Fragment key={to}>
            {i === 2 && (
              <button className="press m-1 flex flex-col items-center justify-center gap-0.5 rounded-control bg-blue font-semibold text-white hover:bg-blue-deep md:order-first md:m-0 md:mb-3 md:min-h-12 md:flex-row md:gap-2" onClick={() => setAdding(true)}>
                <Icon name="plus" />
                <span>{tx('Añadir', 'Add')}</span>
              </button>
            )}
            <a href={`#${to}`} aria-current={route === to ? 'page' : undefined} className={`press flex min-h-16 flex-col items-center justify-center gap-1 rounded-control font-medium md:min-h-11 md:flex-row md:justify-start md:gap-3 md:px-3 ${to === 'ajustes' ? 'max-md:hidden' : ''} ${route === to ? 'text-blue md:bg-tint' : 'text-soft hover:text-ink md:hover:bg-canvas'}`}>
              <Icon name={icon} number={dayNumber(dateOf(now))} className="size-6" />
              <span className="whitespace-nowrap">{label}{to === 'hoy' && waiting > 0 && <> <span className="font-semibold text-blue tabular-nums"><span className="sr-only">, {tx('pendientes', 'waiting')}: </span>{waiting}</span></>}</span>
            </a>
          </Fragment>
        ))}
      </nav>
      <main key={address} className={`enter w-full px-4 pt-6 pb-28 md:px-8 md:pt-10 md:pb-16 lg:px-12 ${{ semana: 'max-w-7xl', hoy: 'max-w-6xl' }[route] ?? 'max-w-4xl'}`}>
        {route === 'hoy' && <Today onOpen={setOpen} />}
        {route === 'semana' && <Week next={address === 'proxima'} onOpen={setOpen} />}
        {route === 'trabajos' && <Jobs onOpen={setOpen} />}
        {route === 'facturas' && <Invoices />}
        {route === 'ajustes' && <SettingsPage />}
      </main>
      </div>
      {adding && <QuickAdd onClose={() => setAdding(false)} />}
      {open && <JobSheet id={open} onClose={() => setOpen(null)} />}
    </>
  )
}
