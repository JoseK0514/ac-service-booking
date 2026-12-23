import { useRef, useState } from 'react'
import { normalizePhone } from '../domain/contact'
import type { Details, Floor } from '../domain/types'
import { useLang } from '../lang'
import { go } from '../router'
import { useStore } from '../store'
import { Action, Check, Choices, Field, PhoneField } from '../ui/controls'
import { floors } from '../ui/labels'
import { TownField } from '../ui/TownField'
import { PrivacyLink } from './Privacy'
import { Step, Trap } from './Shell'

export function DetailsStep() {
  const { tx, pick } = useLang()
  const { draft, setDraft } = useStore()
  const [tried, setTried] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const d = draft.details
  const set = (change: Partial<Details>) => setDraft({ details: { ...d, ...change } })
  const errors = {
    name: d.name.trim().length > 1 ? '' : tx('Escriba su nombre.', 'Enter your name.'),
    phone: normalizePhone(d.phone) ? '' : tx('Escriba un teléfono de 10 números, como 787-555-0100.', 'Enter a 10-digit phone number, such as 787-555-0100.'),
    address: d.address.trim().length > 4 ? '' : tx('Escriba la calle y el número, o la carretera y el kilómetro.', 'Enter the street and number, or the road and kilometer.'),
    town: d.town ? '' : tx('Escoja el pueblo.', 'Choose the town.'),
  }
  const show = (key: keyof typeof errors) => (tried ? errors[key] : '')
  const next = () => {
    setTried(true)
    if (Object.values(errors).every((e) => !e)) return go('revisar')
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
  }

  return (
    <Step n={3} back="hora" title={tx('¿A dónde vamos?', 'Where are we going?')} action={<Action type="submit" form="details">{tx('Revisar', 'Review')}</Action>}>
      <form id="details" ref={form} noValidate className="space-y-8" onSubmit={(e) => { e.preventDefault(); next() }}>
        <div className="space-y-4">
        <Field label={tx('Nombre', 'Name')} autoComplete="name" value={d.name} onChange={(e) => set({ name: e.target.value })} error={show('name')} />
        <PhoneField label={tx('Teléfono', 'Phone')} autoComplete="tel" value={d.phone} onValue={(phone) => set({ phone })} error={show('phone')} />
        <Field label={tx('Dirección', 'Address')} autoComplete="street-address" value={d.address} onChange={(e) => set({ address: e.target.value })} error={show('address')} />
        <TownField value={d.town} onValue={(town) => set({ town })} error={show('town')} />
        </div>
        <section className="space-y-4 border-t border-line pt-6">
        <div>
          <h2>{tx('Para llegar más fácil', 'To find you easily')}</h2>
          <p className="text-soft">{tx('Todo esto es opcional.', 'All of this is optional.')}</p>
        </div>
        <Field label={tx('Urbanización o barrio', 'Neighborhood or barrio')} value={d.area} onChange={(e) => set({ area: e.target.value })} />
        <Field label={tx('Punto de referencia', 'Landmark')} value={d.landmark} onChange={(e) => set({ landmark: e.target.value })} />
        <Choices<Floor> legend={tx('¿Dónde está la unidad?', 'Where is the unit?')} items={(Object.keys(floors) as Floor[]).map((v) => ({ value: v, label: pick(floors[v]) }))} className="grid sm:grid-cols-[1fr_1.3fr_1fr] sm:*:justify-center sm:*:px-2!" value={d.floor} onChange={(floor) => set({ floor })} />
        <Check label={tx('Hay portón o control de acceso', 'There is a gate or access control')} checked={d.gate} onChange={(gate) => set({ gate })} />
        </section>
        <Trap />
        <PrivacyLink />
      </form>
    </Step>
  )
}
