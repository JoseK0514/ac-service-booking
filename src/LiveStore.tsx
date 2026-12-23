import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import mark from './assets/logo-mark.webp'
import type { Reply } from '../server/api'
import type { CustomerAction } from './domain/customer'
import type { State } from './domain/types'
import { LangSwitch, useLang } from './lang'
import { useRoute, visitCode } from './router'
import { newDraft, StoreContext, useMessage, useProblem, type Draft, type Outcome, type Store } from './store'
import { Button } from './ui/controls'

const DRAFT = 'jr-draft-1'

function loadDraft(): Draft {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT)!)
    if (saved?.key && saved.details) return saved
  } catch { /* first visit, or storage is off */ }
  return newDraft()
}

async function call(init: RequestInit): Promise<Reply> {
  const response = await fetch('/api/booking', { ...init, signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`${response.status}`)
  return response.json()
}

export function LiveStore({ children }: { children: ReactNode }) {
  const { tx } = useLang()
  const route = useRoute()
  const code = visitCode(route)
  const [state, setState] = useState<State | null>(null)
  /** The private link that the loaded data belongs to. */
  const [loaded, setLoaded] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [draft, setDraftState] = useState(loadDraft)
  const [tick, setTick] = useState(Date.now)
  const [sending, setSending] = useState(false)
  const busy = useRef(false)
  /** Counts requests, so a slow old answer never replaces a newer one. */
  const turn = useRef(0)
  const { message, notify, settle } = useMessage()
  const explain = useProblem()

  const receive = useCallback((reply: Reply, link: string | null) => {
    const t = Date.now()
    // The server's clock decides, because a phone's clock can be wrong.
    setState({ ...reply.state, offset: reply.now - t })
    setTick(t)
    setLoaded(link)
    setFailed(false)
    settle()
  }, [settle])

  const refresh = useCallback(async () => {
    if (busy.current) return
    const mine = ++turn.current
    try {
      const reply = await call({ headers: code ? { 'x-visit': code } : {} })
      if (mine === turn.current) receive(reply, code)
    } catch {
      if (mine === turn.current) setFailed(true)
    }
  }, [code, receive])

  // Asks again on each new screen and when the customer comes back to the page.
  // No timer: a forgotten open page would keep the database awake.
  useEffect(() => { void refresh() }, [refresh, route])
  useEffect(() => {
    const back = () => document.visibilityState === 'visible' && void refresh()
    document.addEventListener('visibilitychange', back)
    addEventListener('online', back)
    return () => { document.removeEventListener('visibilitychange', back); removeEventListener('online', back) }
  }, [refresh])

  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 10_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)) } catch { /* storage is off */ }
  }, [draft])

  const act = useCallback(async (input: CustomerAction, done?: string): Promise<Outcome> => {
    // A second tap while the first is on its way does nothing.
    if (busy.current) return { ok: false, problem: 'offline' }
    busy.current = true
    setSending(true)
    turn.current++
    settle()
    try {
      const reply = await call({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) })
      receive(reply, reply.code ?? ('code' in input ? input.code : null))
      if (reply.problem) {
        notify(explain(reply.problem))
        return { ok: false, problem: reply.problem }
      }
      if (done) notify(done)
      return { ok: true, code: reply.code! }
    } catch {
      // Stays on screen: a customer who looked away must not think it was sent.
      notify(explain('offline'), true)
      return { ok: false, problem: 'offline' }
    } finally {
      busy.current = false
      setSending(false)
    }
  }, [receive, notify, settle, explain])

  const value = useMemo<Store | null>(
    () => state && {
      state,
      now: tick + state.offset,
      draft,
      setDraft: (change) => setDraftState((d) => ({ ...d, ...change })),
      clearDraft: () => setDraftState(newDraft()),
      act,
      sending,
      message,
      notify,
    },
    [state, tick, draft, act, sending, message, notify],
  )

  if (value && (!code || code === loaded)) return <StoreContext value={value}>{children}</StoreContext>
  return (
    <div className="on-dark min-h-dvh bg-night text-white">
      <div className="mx-auto max-w-2xl px-4 py-3">
        <div className="flex items-center justify-between"><img src={mark} alt="JR Climate Solutions" width={610} height={173} className="h-8 w-auto" /><LangSwitch /></div>
        {failed ? (
          <div role="alert" className="mt-16">
            <h1 className="text-[min(1.875rem,9vw)]">{tx('No hay conexión', 'No connection')}</h1>
            <p className="mb-6 mt-2 text-lg text-frost">{tx('No pudimos abrir la página. Revise su señal.', 'We could not open the page. Check your signal.')}</p>
            <Button onClick={() => { setFailed(false); void refresh() }}>{tx('Intentar otra vez', 'Try again')}</Button>
          </div>
        ) : <p role="status" className="mt-16 text-lg text-frost">{tx('Buscando las horas disponibles', 'Looking for open times')}</p>}
      </div>
    </div>
  )
}
