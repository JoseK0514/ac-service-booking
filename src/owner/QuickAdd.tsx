import { useState } from 'react'
import { quickAdd } from '../domain/bookings'
import { normalizePhone } from '../domain/contact'
import { isFree } from '../domain/schedule'
import { at, range, shortDate } from '../domain/time'
import type { Slot } from '../domain/types'
import { useLang } from '../lang'
import { useStore } from '../store'
import { Button, Choices, Field, Notice, Sheet } from '../ui/controls'

/** Under 15 seconds: the next open window is already chosen, and Block needs nothing else. */
export function QuickAdd({ slot, onClose }: { slot?: Slot; onClose: () => void }) {
  const { tx, lang } = useLang()
  const { state, now, run } = useStore()
  const [count, setCount] = useState(6)
  const free = state.published.filter((s) => at(s.date, s.end) > now && !state.closed.includes(s.date) && isFree(state, [s])).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
  const [id, setId] = useState(slot?.id ?? free[0]?.id ?? '')
  const [who, setWho] = useState('')
  const [error, setError] = useState('')
  const picked = slot ?? free.find((s) => s.id === id)
  const town = (s: Slot) => state.settings.towns.find((t) => t.id === s.town)?.name

  const save = (kind: 'block' | 'visit') => {
    if (!picked) return
    // One box takes a name or a phone, whichever he has.
    const isPhone = /^[\d\s()+.-]{7,}$/.test(who.trim())
    if (kind === 'visit' && !who.trim()) return setError(tx('Escribe un nombre o un teléfono.', 'Enter a name or a phone.'))
    if (kind === 'visit' && isPhone && !normalizePhone(who)) return setError(tx('El teléfono debe tener 10 números.', 'The phone needs 10 digits.'))
    const job = run((s, t) => quickAdd(s, { kind, slots: [picked], ...(isPhone ? { phone: who } : { name: who }) }, t), kind === 'block' ? tx('Horario bloqueado.', 'Time blocked.') : tx('Visita guardada.', 'Visit saved.'))
    if (job) onClose()
  }

  return (
    <Sheet title={slot ? `${shortDate(slot.date, lang)}, ${range(slot.start, slot.end)}` : tx('Añadir', 'Add')} onClose={onClose}>
      {!picked && <Notice>{tx('No quedan horas abiertas. Añade horas en Semana.', 'No open times left. Add times in Week.')}</Notice>}
      {!slot && free.length > 0 && (
        <>
          <Choices legend={tx('¿Cuándo?', 'When?')} className="grid grid-cols-2 gap-2" value={id} onChange={setId} items={free.slice(0, count).map((s) => ({ value: s.id, label: <span className="block first-letter:uppercase">{shortDate(s.date, lang)}</span>, note: <>{range(s.start, s.end)}<span className="block">{town(s)}</span></> }))} />
          {free.length > count && <Button look="quiet" className="-ml-4" onClick={() => setCount(count + 12)}>{tx('Ver más horas', 'See more times')}</Button>}
        </>
      )}
      {picked && (
        <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); save('visit') }}>
          <Field label={tx('Nombre o teléfono', 'Name or phone')} hint={tx('Solo para una visita rápida', 'Only for a quick visit')} value={who} onChange={(e) => { setWho(e.target.value); setError('') }} error={error} />
          <div className="flex flex-wrap gap-2 *:grow">
            <Button type="submit">{tx('Visita rápida', 'Quick visit')}</Button>
            <Button look="secondary" icon="lock" onClick={() => save('block')}>{tx('Bloquear', 'Block')}</Button>
          </div>
        </form>
      )}
    </Sheet>
  )
}
