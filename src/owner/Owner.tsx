import { Fragment, useState } from 'react'
import mark from '../assets/logo-mark.webp'
import { LangSwitch, useLang } from '../lang'
import { useStore } from '../store'
import { Icon, type IconName } from '../ui/Icon'
import { JobSheet } from './JobSheet'
import { Jobs } from './Jobs'
import { QuickAdd } from './QuickAdd'
import { SettingsPage } from './SettingsPage'
import { Today } from './Today'
import { Week } from './Week'

export function Owner({ route }: { route: string }) {
  const { tx } = useLang()
  const { state } = useStore()
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const waiting = state.jobs.filter((j) => ['requested', 'late', 'call'].includes(j.status) || j.proposal?.by === 'customer').length
  const tabs: [string, IconName, string][] = [
    ['hoy', 'day', tx('Hoy', 'Today')],
    ['semana', 'week', tx('Semana', 'Week')],
    ['trabajos', 'jobs', tx('Trabajos', 'Jobs')],
    ['ajustes', 'settings', tx('Ajustes', 'Settings')],
  ]
  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[13rem_minmax(0,1fr)]">
      <header className="on-dark flex items-center justify-between bg-night px-4 py-2 md:flex-col md:items-stretch md:justify-start md:gap-6 md:py-5 md:sticky md:top-0 md:h-dvh">
        <img src={mark} alt="JR Climate Solutions" width={610} height={173} className="h-8 w-auto min-w-0 shrink object-contain object-left md:h-auto md:w-40" />
        <nav aria-label={tx('Principal', 'Main')} className="fixed inset-x-0 bottom-0 z-20 grid text-[min(0.875rem,3.6vw)] grid-cols-5 border-t border-coal bg-night pb-[env(safe-area-inset-bottom)] md:static md:grid-cols-1 md:gap-1 md:text-base md:border-0 md:p-0">
          {tabs.map(([to, icon, label], i) => (
            <Fragment key={to}>
            {i === 2 && (
              <button className="flex flex-col items-center justify-center gap-0.5 font-semibold text-white md:order-first md:mb-3 md:min-h-12 md:flex-row md:gap-2 md:rounded-control md:bg-blue md:hover:bg-blue-deep" onClick={() => setAdding(true)}>
                <span className="grid h-7 w-11 place-items-center rounded-full bg-blue md:w-auto md:bg-transparent"><Icon name="plus" className="size-6" /></span>
                <span>{tx('Añadir', 'Add')}</span>
              </button>
            )}
            <a href={`#${to}`} aria-current={route === to ? 'page' : undefined} className={`flex min-h-15 flex-col items-center justify-center gap-0.5 rounded-control font-semibold md:min-h-12 md:flex-row md:justify-start md:gap-3 md:px-3 ${route === to ? 'text-white md:bg-coal' : 'text-frost hover:text-white'}`}>
              <span className={route === to ? 'text-ice' : ''}><Icon name={icon} className="size-6" /></span>
              <span className="whitespace-nowrap">{label}{to === 'hoy' && waiting > 0 && <> <span className="rounded-full bg-ice px-1.5 text-night"><span className="sr-only">, {tx('pendientes', 'waiting')}: </span>{waiting}</span></>}</span>
            </a>
            </Fragment>
          ))}
        </nav>
        <div className="md:-ml-1 md:mt-auto"><LangSwitch /></div>
      </header>
      <main className="mx-auto w-full max-w-4xl px-4 pb-28 pt-6 md:px-8 md:pb-16 md:pt-8">
        {route === 'hoy' && <Today onOpen={setOpen} />}
        {route === 'semana' && <Week onOpen={setOpen} />}
        {route === 'trabajos' && <Jobs onOpen={setOpen} />}
        {route === 'ajustes' && <SettingsPage />}
      </main>
      {adding && <QuickAdd onClose={() => setAdding(false)} />}
      {open && <JobSheet id={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
