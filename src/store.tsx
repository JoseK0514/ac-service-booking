import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { newCode, type Problem, type Result } from './domain/bookings'
import type { CustomerAction } from './domain/customer'
import type { Details, Job, Price, Slot, State, UnitType } from './domain/types'
import { useLang } from './lang'

// What every screen can use. LiveStore talks to the server. DemoStore keeps example data in the tab.

/** True in the example preview, which has no server. */
export const DEMO = import.meta.env.MODE === 'demo'

export interface Draft {
  key: string
  service: string | null
  units: number
  unitType: UnitType | null
  town: string | null
  slots: Slot[]
  seenPrice: Price | null
  details: Details
}
export const newDraft = (): Draft => ({
  key: newCode(),
  service: null,
  units: 1,
  unitType: null,
  town: null,
  slots: [],
  seenPrice: null,
  details: { name: '', phone: '', address: '', area: '', landmark: '', floor: null, gate: false },
})

/** "offline" means no answer came back. Sending again is safe and never makes a second request. */
export type Outcome = { ok: true; code: string } | { ok: false; problem: Problem | 'offline' }

export interface Store {
  state: State
  now: number
  draft: Draft
  setDraft: (change: Partial<Draft>) => void
  clearDraft: () => void
  /** Does one customer action. Shows the problem, if there is one. */
  act: (input: CustomerAction, done?: string) => Promise<Outcome>
  sending: boolean
  message: string
  notify: (text: string) => void
}

/** The owner's screens run on example data until the owner sign-in exists. */
export interface OwnerStore extends Store {
  update: (change: (state: State, now: number) => State) => void
  /** Runs a booking action. Returns the job, or shows the problem and returns null. */
  run: (action: (state: State, now: number) => Result, done?: string) => Job | null
  advance: (ms: number) => void
  reset: () => void
}

export const StoreContext = createContext<Store>(null!)
export const useStore = () => useContext(StoreContext)
export const useOwnerStore = () => useContext(StoreContext) as OwnerStore

export function useProblem() {
  const { tx } = useLang()
  return (problem: Problem | 'offline') =>
    ({
      taken: tx('Ese horario ya no está disponible. Escoja otro.', 'That time is no longer open. Choose another.'),
      'price-changed': tx('El precio cambió. Revíselo antes de enviar.', 'The price changed. Check it before sending.'),
      'too-many': tx('Ya hay dos solicitudes abiertas con este teléfono. Llámenos para añadir otra.', 'This phone already has two open requests. Call us to add another.'),
      phone: tx('Escriba un teléfono de 10 números, como 787-555-0100.', 'Enter a 10-digit phone number, such as 787-555-0100.'),
      'not-allowed': tx('Esta solicitud cambió. Mire su estado actual.', 'This request changed. Check its current status.'),
      expired: tx('Se acabó el tiempo para hacer esto.', 'The time to do this has passed.'),
      missing: tx('Falta información para guardar.', 'Some information is missing.'),
      'same-day': tx('La visita es hoy. Llámenos para cambiarla.', 'The visit is today. Call us to change it.'),
      offline: tx('Sin conexión. No sabemos si llegó. Envíelo otra vez, no se duplica.', 'No connection. We don’t know if it arrived. Send it again, it won’t be duplicated.'),
    })[problem]
}

/** The line at the top. It leaves after five seconds, unless it has to stay until settle(). */
export function useMessage() {
  const [message, setMessage] = useState('')
  const timer = useRef(0)
  const kept = useRef(false)
  const notify = useCallback((text: string, stay = false) => {
    clearTimeout(timer.current)
    kept.current = stay
    setMessage(text)
    if (!stay) timer.current = window.setTimeout(() => setMessage(''), 5000)
  }, [])
  const settle = useCallback(() => { if (kept.current) notify('') }, [notify])
  return useMemo(() => ({ message, notify, settle }), [message, notify, settle])
}
