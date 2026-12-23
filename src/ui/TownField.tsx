import { useId } from 'react'
import { TOWNS } from '../domain/towns'
import { useLang } from '../lang'

/** The town of an address. The phone's own list opens, and typing a letter jumps to it. */
export function TownField({ value, onValue, error }: { value: string; onValue: (town: string) => void; error?: string }) {
  const id = useId()
  const { tx } = useLang()
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={`mb-1.5 block text-label font-medium ${error ? 'text-bad' : ''}`}>{tx('Pueblo', 'Town')}</label>
      <select id={id} className="field" autoComplete="address-level2" value={value} onChange={(e) => onValue(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}e` : undefined}>
        <option value="">{tx('Escoger pueblo', 'Choose a town')}</option>
        {TOWNS.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      {error && <p id={`${id}e`} className="mt-1.5 text-label font-medium text-bad">{error}</p>}
    </div>
  )
}
