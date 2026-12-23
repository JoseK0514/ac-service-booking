import { dateOf, clock, minutesOf, shortDate } from './domain/time'
import { useLang } from './lang'
import { go } from './router'
import { useDemoTools } from './store'

/** Controls of the example preview. The real site does not include them. */
export function DemoBar({ owner }: { owner: boolean }) {
  const { tx, lang } = useLang()
  const { state, now, advance, reset } = useDemoTools()
  const deadlines = state.jobs.flatMap((j) => [j.status === 'requested' ? j.replyBy : null, j.proposal?.until]).filter((t): t is number => !!t && t > now)
  const tab = (on: boolean) => `min-h-11 px-3 font-medium ${on ? 'text-ink underline decoration-2 underline-offset-8' : 'text-soft hover:text-ink'}`
  return (
    <aside aria-label={tx('Controles de la vista previa', 'Preview controls')} className="flex flex-wrap items-center gap-x-2 border-b border-line bg-wash px-3 text-label print:hidden">
      <button className={tab(!owner)} aria-pressed={!owner} onClick={() => go('inicio')}>{tx('Cliente', 'Customer')}</button>
      <button className={tab(owner)} aria-pressed={owner} onClick={() => go('hoy')}>{tx('Dueño', 'Owner')}</button>
      <details className="relative ml-auto">
        <summary className="flex min-h-11 items-center px-2 font-medium text-soft">{tx('Datos de ejemplo', 'Example data')}</summary>
        <div className="absolute right-0 z-30 w-72 max-w-[calc(100vw-1.5rem)] space-y-3 rounded-card border border-line bg-white p-4 shadow-[0_8px_24px_rgb(15_23_42/0.14)]">
          <p>{tx('Personas, horas y pueblos son ficticios. Use solo datos inventados. Nada se envía.', 'People, times and towns are made up. Use invented details only. Nothing is sent.')}</p>
          <p className="font-medium">{tx('Reloj de la prueba', 'Preview clock')}: {shortDate(dateOf(now), lang)}, {clock(minutesOf(now))}</p>
          <div className="flex flex-wrap gap-2 *:min-h-11 *:rounded-control *:border *:border-rule *:px-3 *:font-medium">
            <button onClick={() => advance(3600_000)}>{tx('+1 hora', '+1 hour')}</button>
            <button disabled={!deadlines.length} className="disabled:text-soft" onClick={() => advance(Math.min(...deadlines) - now + 60_000)}>{tx('Pasar el próximo límite', 'Pass next deadline')}</button>
            <button onClick={() => { reset(); go('inicio') }}>{tx('Empezar de nuevo', 'Start over')}</button>
          </div>
        </div>
      </details>
    </aside>
  )
}
