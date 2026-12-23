import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'
import { useLang } from '../lang'
import { Icon, type IconName } from './Icon'

const link = 'text-current underline decoration-2 underline-offset-[0.35em] hover:decoration-4 disabled:text-soft disabled:no-underline'
const looks = {
  primary: 'cut pl-5 pr-9 text-white',
  secondary: link,
  quiet: `font-semibold! ${link}`,
  danger: 'cut pl-5 pr-9 text-white [--cut:var(--color-bad)] [--cut-hover:var(--color-bad-deep)]',
  /** One cell in a row of joined actions, such as call and WhatsApp. */
  cell: 'relative border border-edge px-3 hover:z-1 hover:border-current',
}
interface Look { look?: keyof typeof looks; icon?: IconName }
const shape = (look: keyof typeof looks, extra = '') =>
  `inline-flex min-h-13 min-w-11 items-center justify-center gap-2 py-2 text-center font-bold leading-tight disabled:cursor-not-allowed ${looks[look]} ${extra}`

export const Button = ({ look = 'primary', icon, className, children, ...rest }: ComponentProps<'button'> & Look) => (
  <button type="button" {...rest} className={shape(look, className)}>{icon && <Icon name={icon} />}{children}</button>
)
export const LinkButton = ({ look = 'secondary', icon, className, children, ...rest }: ComponentProps<'a'> & Look) => (
  <a {...rest} {...(rest.href?.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className={shape(look, className)}>{icon && <Icon name={icon} />}{children}</a>
)

/** The main step on a customer page: a full-width bar on phones, a button on larger screens. */
export const Action = ({ children, ...rest }: ComponentProps<'button'>) => (
  <div className="fixed inset-x-0 bottom-0 z-10 bg-white sm:static sm:mt-9">
    <button type="button" {...rest} className="cut wide flex min-h-16 w-full items-center justify-between gap-6 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-left text-lg leading-tight text-white disabled:cursor-not-allowed max-sm:[--slant:0px] sm:w-auto sm:min-w-72 sm:pl-6 sm:pr-10">{children}<Icon name="next" className="size-6" /></button>
  </div>
)

export function Field({ label, hint, error, optional, multiline, ...rest }: { label: string; hint?: string; error?: string; optional?: boolean; multiline?: boolean } & Omit<ComponentProps<'input'>, 'ref'>) {
  const id = useId()
  const { tx } = useLang()
  const props = {
    ...rest,
    id,
    'aria-invalid': !!error,
    'aria-describedby': [hint && `${id}h`, error && `${id}e`].filter(Boolean).join(' ') || undefined,
    className: 'block min-h-9 w-full bg-transparent px-4 pb-2.5 pt-0.5 text-lg font-semibold outline-none',
  }
  return (
    <div className={`relative border bg-white has-focus-visible:z-3 has-focus-visible:outline-3 has-focus-visible:outline-blue ${error ? 'z-2 border-bad' : 'border-edge'}`}>
      <label htmlFor={id} className="block px-4 pt-2.5 text-base text-soft">{label}{optional && ` (${tx('opcional', 'optional')})`}</label>
      {multiline ? <textarea rows={2} {...(props as ComponentProps<'textarea'>)} /> : <input {...props} />}
      {hint && <p id={`${id}h`} className="px-4 pb-2.5 text-sm text-soft">{hint}</p>}
      {error && <p id={`${id}e`} className="px-4 pb-2.5 font-semibold text-bad">{error}</p>}
    </div>
  )
}

export interface Item<T> { value: T; label: ReactNode; note?: ReactNode; disabled?: boolean }

/** Native radios, so arrow keys and screen readers work without extra code. */
export function Choices<T extends string | number>({ legend, hideLegend, items, value, onChange, className = 'flex flex-wrap', error, optional }: { legend: string; hideLegend?: boolean; items: Item<T>[]; value: T | null; onChange: (value: T) => void; className?: string; error?: string; optional?: boolean }) {
  const name = useId()
  const { tx } = useLang()
  return (
    <fieldset aria-describedby={error ? `${name}e` : undefined}>
      <legend className={hideLegend ? 'sr-only' : 'mb-2 font-bold'}>{legend}{optional && <span className="font-normal text-soft"> ({tx('opcional', 'optional')})</span>}</legend>
      <div className={`joined ${className}`}>
        {items.map((item) => (
          <label key={item.value} className="tile">
            <input type="radio" className="sr-only" name={name} checked={item.value === value} disabled={item.disabled} onChange={() => onChange(item.value)} />
            <span className="min-w-0"><span className="block font-bold">{item.label}</span>{item.note && <span className="block text-sm text-soft">{item.note}</span>}</span>
          </label>
        ))}
      </div>
      {error && <p id={`${name}e`} className="mt-2 font-semibold text-bad">{error}</p>}
    </fieldset>
  )
}

export const Check = ({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (on: boolean) => void }) => (
  <label className="flex min-h-12 items-center gap-3 py-1.5">
    <input type="checkbox" className="size-6 shrink-0 accent-blue" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span><span className="font-semibold">{label}</span>{note && <span className="block text-sm text-soft">{note}</span>}</span>
  </label>
)

/** 'act' needs the owner, 'bad' is a problem, 'plain' is only information. */
export type Tone = 'act' | 'bad' | 'plain'
export const Status = ({ tone = 'plain', children }: { tone?: Tone; children: ReactNode }) => <span className={`font-bold ${{ act: 'text-blue in-[.on-dark]:text-ice', bad: 'text-bad', plain: 'text-soft' }[tone]}`}>{children}</span>

/** A black area for the one thing that matters now. */
export const Slab = ({ children, className = '' }: { children: ReactNode; className?: string }) => <section className={`on-dark -mx-4 bg-night px-4 py-6 text-white sm:mx-0 sm:px-6 ${className}`}>{children}</section>

let openSheets = 0

/** Bottom sheet on phones, centered window on larger screens. */
export function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const { tx } = useLang()
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    openSheets++
    document.documentElement.style.overflow = 'hidden'
    return () => { if (--openSheets === 0) document.documentElement.style.overflow = '' }
  }, [])
  return (
    <dialog ref={ref} className="sheet" aria-labelledby={id} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onClose() }} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="flex max-h-[92dvh] flex-col">
        <header className="on-dark flex items-center justify-between gap-3 bg-night py-2 pl-5 pr-2 text-white">
          <h2 id={id} className="min-w-0 text-xl first-letter:uppercase">{title}</h2>
          <button className="grid size-12 shrink-0 place-items-center hover:bg-coal" aria-label={tx('Cerrar', 'Close')} onClick={onClose}><Icon name="close" /></button>
        </header>
        <div className="grow overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-x-7 gap-y-2 border-t border-line px-5 py-3">{footer}</footer>}
      </div>
    </dialog>
  )
}
