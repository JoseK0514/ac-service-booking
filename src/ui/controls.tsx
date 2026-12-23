import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react'
import { typePhone } from '../domain/contact'
import { useLang } from '../lang'
import { Icon, type IconName } from './Icon'
import { leave, settleIn } from './leave'

const looks = {
  primary: 'min-h-12 rounded-control bg-blue px-5 font-semibold text-white hover:bg-blue-deep disabled:bg-line disabled:text-soft',
  secondary: 'min-h-12 rounded-control border border-rule bg-white px-4 font-semibold text-ink hover:border-edge hover:bg-canvas disabled:text-soft in-[.on-dark]:border-night-edge in-[.on-dark]:bg-transparent in-[.on-dark]:text-white in-[.on-dark]:hover:bg-night-field',
  /** A link among other things. Never the way forward. */
  quiet: 'min-h-11 rounded-control font-medium text-blue underline-offset-4 hover:underline',
  danger: 'min-h-12 rounded-control bg-bad px-5 font-semibold text-white hover:bg-bad-deep',
  /** Sits on the corner of a picture. */
  corner: 'size-11 rounded-control bg-night text-white',
  /** A quiet action that takes something away. */
  remove: 'min-h-11 rounded-control font-medium text-bad underline-offset-4 hover:underline',
}
interface Look { look?: keyof typeof looks; icon?: IconName }
const shape = (look: keyof typeof looks, extra = '') =>
  `press inline-flex min-w-11 items-center justify-center gap-2 py-2 text-center leading-tight disabled:cursor-not-allowed ${looks[look]} ${extra}`

/** `busy` is for a form. A click that returns a promise needs nothing: the button waits for it. `doing` replaces the words meanwhile. */
interface Wait { busy?: boolean; doing?: string }

/** While its work is on the way, the button shows it and ignores more taps. It keeps its size and the focus. */
export function Button({ look = 'primary', icon, className = '', busy, doing, onClick, children, ...rest }: ComponentProps<'button'> & Look & Wait) {
  const [waiting, setWaiting] = useState(false)
  const on = busy || waiting
  const click = async (e: MouseEvent<HTMLButtonElement>) => {
    if (on) return e.preventDefault()
    const work: unknown = onClick?.(e)
    if (!(work instanceof Promise)) return
    setWaiting(true)
    try { await work } finally { setWaiting(false) }
  }
  return (
    <button type="button" {...rest} onClick={click} aria-busy={on || undefined} className={shape(look, `${className} ${on ? 'working cursor-progress!' : ''}`)}>
      {icon && <Icon name={icon} />}
      {on && doing ? <span className="grid *:[grid-area:1/1]"><span className="invisible">{children}</span><span>{doing}</span></span> : children}
    </button>
  )
}
export const LinkButton = ({ look = 'secondary', icon, className, children, ...rest }: ComponentProps<'a'> & Look) => (
  <a {...rest} {...(rest.href?.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className={shape(look, className)}>{icon && <Icon name={icon} />}{children}</a>
)

/** The main step on a customer page. It stays in reach at the bottom of the window, and the page passes under it. The note is what they must know before they press. */
export const Action = ({ note, ...rest }: ComponentProps<'button'> & Wait & { note?: ReactNode }) => (
  <div className="fixed inset-x-0 bottom-0 z-10 tight:static! tight:mt-6 tight:border-0 tight:bg-transparent tight:px-0 border-t border-ink/8 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:sticky sm:mt-2 sm:border-0 sm:bg-canvas sm:px-0 sm:py-5 sm:before:pointer-events-none sm:before:absolute sm:before:inset-x-0 sm:before:bottom-full sm:before:h-6 sm:before:bg-linear-to-t sm:before:from-canvas sm:before:to-transparent">
    {note && <p className="mb-3 text-label sm:mb-4 sm:text-body">{note}</p>}
    <Button {...rest} className="w-full min-h-13!" />
  </div>
)

type FieldProps = { label: string; hint?: string; error?: string; optional?: boolean; multiline?: boolean } & Omit<ComponentProps<'input'>, 'ref'>

export function Field({ label, hint, error, optional, multiline, ...rest }: FieldProps) {
  const id = useId()
  const { tx } = useLang()
  const props = {
    ...rest,
    id,
    'aria-invalid': !!error,
    'aria-describedby': [hint && `${id}h`, error && `${id}e`].filter(Boolean).join(' ') || undefined,
    className: 'field',
  }
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={`mb-1.5 block text-label font-medium ${error ? 'text-bad' : ''}`}>{label}{optional && <span className="font-normal text-soft"> ({tx('opcional', 'optional')})</span>}</label>
      {multiline ? <textarea rows={3} {...(props as ComponentProps<'textarea'>)} /> : <input {...props} />}
      {hint && <p id={`${id}h`} className="mt-1.5 text-label text-soft">{hint}</p>}
      {error && <p id={`${id}e`} className="mt-1.5 text-label font-medium text-bad">{error}</p>}
    </div>
  )
}

/** Adds the dashes while the person types at the end. Typing in the middle is left alone until they move on. */
export const PhoneField = ({ value, onValue, ...rest }: Omit<FieldProps, 'value' | 'onChange' | 'type'> & { value: string; onValue: (phone: string) => void }) => (
  <Field
    {...rest}
    type="tel"
    inputMode="tel"
    value={value}
    onChange={({ target: t }) => onValue(t.selectionEnd === t.value.length ? typePhone(t.value) : t.value)}
    onBlur={() => onValue(typePhone(value))}
  />
)

export interface Item<T> { value: T; label: ReactNode; note?: ReactNode; disabled?: boolean }

/** Native radios, so arrow keys and screen readers work without extra code. */
export function Choices<T extends string | number>({ legend, hideLegend, items, value, onChange, className = 'flex flex-wrap', error, optional }: { legend: string; hideLegend?: boolean; items: Item<T>[]; value: T | null; onChange: (value: T) => void; className?: string; error?: string; optional?: boolean }) {
  const name = useId()
  const { tx } = useLang()
  return (
    <fieldset aria-describedby={error ? `${name}e` : undefined}>
      <legend className={hideLegend ? 'sr-only' : 'mb-2 text-label font-medium'}>{legend}{optional && <span className="font-normal text-soft"> ({tx('opcional', 'optional')})</span>}</legend>
      <div className={`gap-2 ${className}`}>
        {items.map((item) => (
          <label key={item.value} className="tile">
            <input type="radio" className="sr-only" name={name} checked={item.value === value} disabled={item.disabled} onChange={() => onChange(item.value)} />
            <span className="min-w-0"><span className="block font-medium">{item.label}</span>{item.note && <span className="block text-label text-soft">{item.note}</span>}</span>
          </label>
        ))}
      </div>
      {error && <p id={`${name}e`} className="mt-2 text-label font-medium text-bad">{error}</p>}
    </fieldset>
  )
}

export const Check = ({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (on: boolean) => void }) => (
  <label className={`flex min-h-11 gap-3 py-1.5 ${note ? 'items-start' : 'items-center'}`}>
    <input type="checkbox" className="tick" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span>{label}{note && <span className="block text-label text-soft">{note}</span>}</span>
  </label>
)

/** A list of facts. The name stands beside its value, and above it when there is no room. */
export const Facts = ({ children, className = '' }: { children: ReactNode; className?: string }) => <dl className={`divide-y divide-line ${className}`}>{children}</dl>
export const Fact = ({ label, children, action }: { label: string; children: ReactNode; action?: ReactNode }) => (
  <div className="flex flex-wrap gap-x-4 py-3">
    <dt className="w-26 shrink-0 text-soft">{label}</dt>
    <dd className="flex min-w-0 grow basis-40 items-start justify-between gap-4 break-words"><div className="min-w-0">{children}</div>{action}</dd>
  </div>
)

/** 'act' needs the owner, 'bad' is a problem, 'plain' is only information. */
export type Tone = 'act' | 'bad' | 'plain'
export const Status = ({ tone = 'plain', children }: { tone?: Tone; children: ReactNode }) => <span className={`text-label font-medium ${{ act: 'text-blue', bad: 'text-bad', plain: 'text-soft' }[tone]}`}>{children}</span>

let openSheets = 0

/** Bottom sheet on phones, centered window on larger screens. With `rise` it slides all the way up from the edge of a phone. */
export function Sheet({ title, onClose, children, footer, rise }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; rise?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const { tx } = useLang()
  useLayoutEffect(() => {
    const dialog = ref.current!
    settleIn(dialog)
    if (!dialog.open) dialog.showModal()
    openSheets++
    document.documentElement.style.overflow = 'hidden'
    return () => {
      if (--openSheets === 0) document.documentElement.style.overflow = ''
      leave(dialog)
    }
  }, [])
  /** A sheet that moves to its next step starts at the top, and the keyboard goes with it. */
  const shown = useRef(title)
  useLayoutEffect(() => {
    if (shown.current === title) return
    shown.current = title
    const dialog = ref.current!
    dialog.querySelector('[data-body]')!.scrollTop = 0
    if (!dialog.contains(document.activeElement)) dialog.querySelector('h2')!.focus()
  }, [title])
  return (
    <dialog ref={ref} className={rise ? 'sheet rise' : 'sheet'} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onClose() }} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line py-2 pl-5 pr-2">
          <h2 id={id} tabIndex={-1} className="min-w-0 first-letter:uppercase">{title}</h2>
          <button className="press grid size-11 shrink-0 place-items-center rounded-control hover:bg-canvas" aria-label={tx('Cerrar', 'Close')} onClick={onClose}><Icon name="close" /></button>
        </header>
        <div data-body className="grow overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-3">{footer}</footer>}
      </div>
    </dialog>
  )
}
