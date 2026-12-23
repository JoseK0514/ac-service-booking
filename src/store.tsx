import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { expire, newCode, type Problem, type Result } from './domain/bookings'
import { seed } from './domain/seed'
import type { Details, Job, Price, Slot, State, UnitType } from './domain/types'
import { useLang } from './lang'

// Everything lives in this browser tab. Replace this file with server calls when the
// database arrives: the screens only use `state`, `now`, `run` and `update`.

const KEY = 'jr-demo-1'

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

interface Value {
  state: State
  now: number
  draft: Draft
  setDraft: (change: Partial<Draft>) => void
  clearDraft: () => void
  update: (change: (state: State, now: number) => State) => void
  /** Runs a booking action. Returns the job, or shows the problem and returns null. */
  run: (action: (state: State, now: number) => Result, done?: string) => Job | null
  message: string
  notify: (text: string) => void
  advance: (ms: number) => void
  reset: () => void
}
const Context = createContext<Value>(null!)
export const useStore = () => useContext(Context)

export function useProblem() {
  const { tx } = useLang()
  return (problem: Problem) =>
    ({
      taken: tx('Ese horario ya no está disponible. Escoja otro.', 'That time is no longer open. Choose another.'),
      'price-changed': tx('El precio cambió. Revíselo antes de enviar.', 'The price changed. Check it before sending.'),
      'too-many': tx('Ya hay dos solicitudes abiertas con este teléfono. Llámenos para añadir otra.', 'This phone already has two open requests. Call us to add another.'),
      phone: tx('Escriba un teléfono de 10 números, como 787-555-0100.', 'Enter a 10-digit phone number, such as 787-555-0100.'),
      'not-allowed': tx('Esta solicitud cambió. Mire su estado actual.', 'This request changed. Check its current status.'),
      expired: tx('Se acabó el tiempo para hacer esto.', 'The time to do this has passed.'),
      missing: tx('Falta información para guardar.', 'Some information is missing.'),
      'same-day': tx('La visita es hoy. Llámenos para cambiarla.', 'The visit is today. Call us to change it.'),
    })[problem]
}

function load(): { state: State; draft: Draft } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY)!)
    if (saved?.state?.jobs && saved.draft) return saved
  } catch { /* first visit, or storage is off */ }
  return { state: seed(Date.now()), draft: newDraft() }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [first] = useState(load)
  const [state, setState] = useState(first.state)
  const [draft, setDraftState] = useState(first.draft)
  const [tick, setTick] = useState(Date.now)
  const [message, setMessage] = useState('')
  const explain = useProblem()
  const timer = useRef(0)
  const now = tick + state.offset

  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 10_000)
    return () => clearInterval(id)
  }, [])

  // Holds and offers end while a screen is open.
  useEffect(() => setState((s) => expire(s, now)), [now])

  useEffect(() => {
    // Photos stay in memory only. They would fill the browser's storage.
    const jobs = state.jobs.map((j) => ({ ...j, photos: [] }))
    try { sessionStorage.setItem(KEY, JSON.stringify({ state: { ...state, jobs }, draft })) } catch { /* storage is off */ }
  }, [state, draft])

  const notify = useCallback((text: string) => {
    clearTimeout(timer.current)
    setMessage(text)
    timer.current = window.setTimeout(() => setMessage(''), 5000)
  }, [])

  const value = useMemo<Value>(
    () => ({
      state,
      now,
      draft,
      message,
      notify,
      setDraft: (change) => setDraftState((d) => ({ ...d, ...change })),
      clearDraft: () => setDraftState(newDraft()),
      update: (change) => setState((s) => change(s, Date.now() + s.offset)),
      run: (action, done) => {
        const result = action(state, Date.now() + state.offset)
        if (!result.ok) {
          setState((s) => expire(s, Date.now() + s.offset))
          notify(explain(result.problem))
          return null
        }
        setState(result.state)
        if (done) notify(done)
        return result.job
      },
      advance: (ms) => setState((s) => ({ ...s, offset: s.offset + ms })),
      reset: () => {
        setState(seed(Date.now()))
        setDraftState(newDraft())
        setTick(Date.now())
      },
    }),
    [state, now, draft, message, notify, explain],
  )
  return <Context value={value}>{children}</Context>
}
