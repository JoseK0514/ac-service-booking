import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'
import { useLang } from '../lang'
import { Icon, type IconName } from './Icon'

const looks = {
  primary: 'bg-blue text-white hover:bg-blue-deep border-transparent',
  secondary: 'bg-white text-ink border-edge hover:border-ink',
  quiet: 'bg-transparent text-blue border-transparent underline underline-offset-4 hover:text-blue-deep',
  danger: 'bg-white text-bad border-bad hover:bg-bad-wash',
  dark: 'bg-coal text-white border-frost/40 hover:border-white',
  light: 'bg-white text-ink border-white hover:bg-frost',
}
interface Look { look?: keyof typeof looks; icon?: IconName }
const shape = (look: keyof typeof looks, extra = '') =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-control border px-4 py-2 text-center font-semibold leading-tight transition-colors disabled:cursor-not-allowed disabled:border-line disabled:bg-wash disabled:text-soft ${looks[look]} ${extra}`

export const Button = ({ look = 'primary', icon, className, children, ...rest }: ComponentProps<'button'> & Look) => (
  <button type="button" {...rest} className={shape(look, className)}>{icon && <Icon name={icon} />}{children}</button>
)
export const LinkButton = ({ look = 'secondary', icon, className, children, ...rest }: ComponentProps<'a'> & Look) => (
  <a {...rest} {...(rest.href?.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className={shape(look, className)}>{icon && <Icon name={icon} />}{children}</a>
)

export function Field({ label, hint, error, optional, multiline, ...rest }: { label: string; hint?: string; error?: string; optional?: boolean; multiline?: boolean } & Omit<ComponentProps<'input'>, 'ref'>) {
  const id = useId()
  const { tx } = useLang()
  const props = {
    ...rest,
    id,
    'aria-invalid': !!error,
    'aria-describedby': [hint && `${id}h`, error && `${id}e`].filter(Boolean).join(' ') || undefined,
    className: `mt-1.5 block min-h-12 w-full rounded-control border bg-white px-3.5 py-2.5 ${error ? 'border-bad ring-1 ring-bad' : 'border-edge'}`,
  }
  return (
    <div>
      <label htmlFor={id} className="font-semibold">{label}{optional && <span className="font-normal text-soft"> ({tx('opcional', 'optional')})</span>}</label>
      {hint && <p id={`${id}h`} className="text-sm text-soft">{hint}</p>}
      {multiline ? <textarea rows={2} {...(props as ComponentProps<'textarea'>)} /> : <input {...props} />}
      {error && <p id={`${id}e`} className="mt-1.5 text-sm font-semibold text-bad">{error}</p>}
    </div>
  )
}

export interface Item<T> { value: T; label: ReactNode; note?: ReactNode; disabled?: boolean }

/** Native radios, so arrow keys and screen readers work without extra code. */
export function Choices<T extends string | number>({ legend, hideLegend, items, value, onChange, className = 'flex flex-wrap gap-2', error, optional }: { legend: string; hideLegend?: boolean; items: Item<T>[]; value: T | null; onChange: (value: T) => void; className?: string; error?: string; optional?: boolean }) {
  const name = useId()
  const { tx } = useLang()
  return (
    <fieldset aria-describedby={error ? `${name}e` : undefined}>
      <legend className={hideLegend ? 'sr-only' : 'mb-1.5 font-semibold'}>{legend}{optional && <span className="font-normal text-soft"> ({tx('opcional', 'optional')})</span>}</legend>
      <div className={className}>
        {items.map((item) => (
          <label key={item.value} className="tile">
            <input type="radio" className="sr-only" name={name} checked={item.value === value} disabled={item.disabled} onChange={() => onChange(item.value)} />
            <span className="min-w-0"><span className="block font-semibold">{item.label}</span>{item.note && <span className="block text-sm text-soft">{item.note}</span>}</span>
          </label>
        ))}
      </div>
      {error && <p id={`${name}e`} className="mt-1.5 text-sm font-semibold text-bad">{error}</p>}
    </fieldset>
  )
}

export const Check = ({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (on: boolean) => void }) => (
  <label className="flex min-h-12 items-center gap-3 py-1.5">
    <input type="checkbox" className="size-6 shrink-0 accent-blue" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span><span className="font-semibold">{label}</span>{note && <span className="block text-sm text-soft">{note}</span>}</span>
  </label>
)

const tones = { info: 'bg-blue-wash text-ink', good: 'bg-good-wash text-good', warn: 'bg-warn-wash text-warn', bad: 'bg-bad-wash text-bad', plain: 'bg-wash text-ink' }
export type Tone = keyof typeof tones
export const Notice = ({ tone = 'info', children, className = '' }: { tone?: Tone; children: ReactNode; className?: string }) => <div className={`rounded-control px-4 py-3 ${tones[tone]} ${className}`}>{children}</div>
export const Tag = ({ tone = 'plain', children }: { tone?: Tone; children: ReactNode }) => <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-semibold ${tones[tone]}`}>{children}</span>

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
        <header className="flex items-center justify-between gap-3 border-b border-line py-2 pl-5 pr-2">
          <h2 id={id} className="min-w-0 text-xl first-letter:uppercase">{title}</h2>
          <button className="grid size-12 shrink-0 place-items-center rounded-control hover:bg-wash" aria-label={tx('Cerrar', 'Close')} onClick={onClose}><Icon name="close" /></button>
        </header>
        <div className="grow overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="flex flex-wrap gap-2 border-t border-line px-5 py-3 *:grow">{footer}</footer>}
      </div>
    </dialog>
  )
}
