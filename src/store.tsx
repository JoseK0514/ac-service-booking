import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { newCode, type Problem } from './domain/bookings'
import type { Turn } from './domain/assistant'
import type { CustomerAction } from './domain/customer'
import type { OwnerAction } from './domain/owner'
import type { Details, Price, Slot, State, UnitType } from './domain/types'
import { useLang } from './lang'

// What every screen can use. LiveStore talks to the server. DemoStore keeps example data in the tab.

/** True in the example preview, which has no server. */
export const DEMO = import.meta.env.MODE === 'demo'

export interface Draft {
  key: string
  service: string | null
  units: number
  unitType: UnitType | null
  slots: Slot[]
  seenPrice: Price | null
  details: Details
  /** A hidden field. Only a program fills it. */
  trap: string
}
export const newDraft = (): Draft => ({
  key: newCode(),
  service: null,
  units: 1,
  unitType: null,
  slots: [],
  seenPrice: null,
  details: { name: '', phone: '', address: '', area: '', town: '', landmark: '', floor: null, gate: false },
  trap: '',
})

/** Why the assistant gave no answer: too many questions, a failure on our side, or no signal. */
export type NoAnswer = 'busy' | 'down' | 'offline'

/** "offline" means no answer came back. Sending again is safe and never makes a second request. */
export type Outcome = { ok: true; code: string } | { ok: false; problem: Problem | 'offline' }

interface Shared {
  state: State
  now: number
  sending: boolean
  message: string
  notify: (text: string) => void
}

/** The customer's screens. */
export interface Store extends Shared {
  draft: Draft
  setDraft: (change: Partial<Draft>) => void
  clearDraft: () => void
  /** Does one customer action. Shows the problem, if there is one. */
  act: (input: CustomerAction, done?: string) => Promise<Outcome>
  /** Saves one photo of a visit, already shrunk. */
  addPhoto: (code: string, picture: Blob) => Promise<Outcome>
  /** Sends the talk so far to the assistant. The last turn is the new question. */
  ask: (turns: Turn[]) => Promise<{ text: string } | { error: NoAnswer }>
}

/** The owner's screens. */
export interface OwnerStore extends Shared {
  /** Does one owner action. Shows the problem and returns false when nothing was saved. */
  save: (input: OwnerAction, done?: string) => Promise<boolean>
  /** The last email about a request did not leave. */
  mailFailing: boolean
}

/** The example preview runs both sides in one tab. */
export interface DemoTools extends Store, OwnerStore {
  advance: (ms: number) => void
  reset: () => void
}

export const StoreContext = createContext<Shared>(null!)
export const useStore = () => useContext(StoreContext) as Store
export const useOwnerStore = () => useContext(StoreContext) as OwnerStore
export const useDemoTools = () => useContext(StoreContext) as DemoTools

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
      photo: tx('No pudimos guardar la foto. Su solicitud sigue igual.', 'We could not save the photo. Your request is unchanged.'),
      refused: tx('No pudimos recibir su solicitud por aquí. Llámenos.', 'We could not take your request here. Call us.'),
      amount: tx('Esa cantidad no es correcta.', 'That amount is not right.'),
      offline: tx('Sin conexión. No sabemos si llegó. Envíelo otra vez, no se duplica.', 'No connection. We don’t know if it arrived. Send it again, it won’t be duplicated.'),
    })[problem]
}

/** The same problems, said to the owner. */
export function useOwnerProblem() {
  const { tx } = useLang()
  return (problem: Problem | 'offline') =>
    ({
      taken: tx('Otra persona tomó esa hora. Escoge otra.', 'Someone else took that time. Choose another.'),
      'price-changed': tx('El precio cambió. Revísalo.', 'The price changed. Check it.'),
      'too-many': tx('Este teléfono ya tiene dos solicitudes abiertas.', 'This phone already has two open requests.'),
      phone: tx('El teléfono debe tener 10 números.', 'The phone needs 10 digits.'),
      'not-allowed': tx('Esto cambió mientras lo mirabas. No se guardó nada. Revísalo otra vez.', 'This changed while you were looking. Nothing was saved. Check it again.'),
      expired: tx('Se acabó el tiempo para hacer esto. Llama al cliente.', 'The time to do this has passed. Call the customer.'),
      missing: tx('Falta información, o el enlace del mapa no sirve.', 'Some information is missing, or the map link doesn’t work.'),
      'same-day': tx('La visita es hoy. Llama al cliente.', 'The visit is today. Call the customer.'),
      photo: tx('No se pudo guardar la foto.', 'The photo could not be saved.'),
      refused: tx('Llegaron demasiadas solicitudes. Espera un rato.', 'Too many requests came in. Wait a while.'),
      amount: tx('El pago pasa de lo que falta. Revisa la cantidad.', 'The payment is more than what is left. Check the amount.'),
      offline: tx('Sin conexión. No sabemos si se guardó. Inténtalo otra vez, no se duplica.', 'No connection. We don’t know if it was saved. Try again, it won’t be duplicated.'),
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
