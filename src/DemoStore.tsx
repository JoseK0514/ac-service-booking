import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { expire, type Problem } from './domain/bookings'
import { customerAct } from './domain/customer'
import { eraseOld } from './domain/privacy'
import { ownerAct } from './domain/owner'
import { useLang } from './lang'
import { seed } from './domain/seed'
import type { State } from './domain/types'
import { dataUrl } from './ui/photos'
import { newDraft, StoreContext, useMessage, useOwnerProblem, useProblem, type DemoTools, type Draft } from './store'

// The example preview. Everything lives in this browser tab.

const KEY = 'jr-demo-3'

function load(): { state: State; draft: Draft } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY)!)
    if (saved?.state?.jobs && saved.draft) return saved
  } catch { /* first visit, or storage is off */ }
  return { state: seed(Date.now()), draft: newDraft() }
}

export function DemoStore({ children }: { children: ReactNode }) {
  const [first] = useState(load)
  const [state, setState] = useState(first.state)
  const [draft, setDraftState] = useState(first.draft)
  const [tick, setTick] = useState(Date.now)
  const { message, notify } = useMessage()
  const explain = useProblem()
  const { tx, lang } = useLang()
  const explainOwner = useOwnerProblem()
  const now = tick + state.offset
  /** Several photos arrive one after another, before the screen draws again. */
  const latest = useRef(state)
  useEffect(() => { latest.current = state }, [state])

  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 10_000)
    return () => clearInterval(id)
  }, [])

  // Holds and offers end while a screen is open.
  useEffect(() => setState((s) => eraseOld(expire(s, now), now)), [now, state.settings.keepMonths])

  useEffect(() => {
    // Photos stay in memory only. They would fill the browser's storage.
    const jobs = state.jobs.map((j) => ({ ...j, photos: [] }))
    try { sessionStorage.setItem(KEY, JSON.stringify({ state: { ...state, jobs }, draft })) } catch { /* storage is off */ }
  }, [state, draft])

  const value = useMemo<DemoTools>(() => {
    const attempt = <Yes extends { ok: true; state: State }>(action: (state: State, now: number) => Yes | { ok: false; problem: Problem }, words: (p: Problem) => string, done?: string) => {
      const result = action(latest.current, Date.now() + state.offset)
      if (result.ok) {
        latest.current = result.state
        setState(result.state)
        if (done) notify(done)
      } else {
        setState((s) => expire(s, Date.now() + s.offset))
        notify(words(result.problem))
      }
      return result
    }
    const act: DemoTools['act'] = async (input, done) => {
      const result = attempt((s, t) => customerAct(s, input, t), explain, done)
      return result.ok ? { ok: true, code: result.job.code } : result
    }
    return {
      state,
      now,
      draft,
      message,
      notify,
      sending: false,
      setDraft: (change) => setDraftState((d) => ({ ...d, ...change })),
      clearDraft: () => setDraftState(newDraft()),
      save: async (input, done) => attempt((s, t) => ownerAct(s, input, t), explainOwner, done).ok,
      mailFailing: false,
      act,
      addPhoto: async (code, picture) => act({ action: 'addPhoto', code, photo: await dataUrl(picture) }),
      // The example has no server, so nothing is sent anywhere.
      ask: async () => {
        await new Promise((done) => setTimeout(done, 700))
        return { text: tx('Esta vista de ejemplo no tiene el asistente conectado. En el sitio real contesta con los servicios, los precios y las horas que publica el dueño.', 'This example preview has no assistant connected. On the real site it answers with the services, prices and times the owner publishes.') }
      },
      advance: (ms) => setState((s) => ({ ...s, offset: s.offset + ms })),
      reset: () => {
        setState(seed(Date.now()))
        setDraftState(newDraft())
        setTick(Date.now())
      },
    }
  }, [state, now, draft, message, notify, explain, explainOwner, lang])
  return <StoreContext value={value}>{children}</StoreContext>
}
