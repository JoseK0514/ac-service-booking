import type { ReactNode } from 'react'
// Built into the page, so the logo is there from the first moment and on every screen.
import mark from '../assets/logo-mark.webp?inline'
import { LangSwitch, useLang } from '../lang'
import { Icon } from './Icon'

/** The mark reads "JR" with a snowflake, so the full name always goes next to it. */
export const Brand = () => (
  <span className="flex min-w-0 items-center gap-3">
    <img src={mark} alt="" width={366} height={104} className="h-[28px] w-auto shrink-0 sm:h-[32px]" />
    <span className="min-w-0 text-label leading-tight font-semibold max-sm:max-w-24 sm:text-body">JR Climate Solutions</span>
  </span>
)

/** The same bar in the same place on every page. */
export function TopBar({ back, wide, home = 'inicio', tools }: { back?: string; wide?: boolean; home?: string; tools?: ReactNode }) {
  const { tx } = useLang()
  return (
    <header className="on-dark print:hidden bg-night text-white">
      <div className={`mx-auto flex min-h-16 flex-wrap items-center gap-1 px-4 ${wide ? 'md:px-6' : 'max-w-[60rem]'}`}>
        {back && <a href={`#${back}`} className="press -ml-3 grid size-11 shrink-0 place-items-center rounded-control hover:bg-night-field" aria-label={tx('Atrás', 'Back')}><Icon name="back" /></a>}
        <a href={`#${home}`} aria-label={tx('JR Climate Solutions, inicio', 'JR Climate Solutions, home')} className="flex min-h-11 min-w-0 items-center"><Brand /></a>
        <div className="-mr-3 ml-auto flex shrink-0 items-center"><LangSwitch />{tools}</div>
      </div>
    </header>
  )
}
