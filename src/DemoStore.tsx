import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { expire, type Result } from './domain/bookings'
import { customerAct } from './domain/customer'
import { seed } from './domain/seed'
import type { State } from './domain/types'
import { newDraft, StoreContext, useMessage, useProblem, type Draft, type OwnerStore } from './store'

// The example preview. Everything lives in this browser tab.

const KEY = 'jr-demo-1'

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

  const value = useMemo<OwnerStore>(() => {
    const attempt = (action: (state: State, now: number) => Result, done?: string) => {
      const result = action(state, Date.now() + state.offset)
      if (result.ok) {
        setState(result.state)
        if (done) notify(done)
      } else {
        setState((s) => expire(s, Date.now() + s.offset))
        notify(explain(result.problem))
      }
      return result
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
      update: (change) => setState((s) => change(s, Date.now() + s.offset)),
      run: (action, done) => {
        const result = attempt(action, done)
        return result.ok ? result.job : null
      },
      act: async (input, done) => {
        const result = attempt((s, t) => customerAct(s, input, t), done)
        return result.ok ? { ok: true, code: result.job.code } : result
      },
      advance: (ms) => setState((s) => ({ ...s, offset: s.offset + ms })),
      reset: () => {
        setState(seed(Date.now()))
        setDraftState(newDraft())
        setTick(Date.now())
      },
    }
  }, [state, now, draft, message, notify, explain])
  return <StoreContext value={value}>{children}</StoreContext>
}
