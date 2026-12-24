import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Reply } from '../server/api'
import { newCode } from './domain/bookings'
import type { CustomerAction } from './domain/customer'
import { useLang } from './lang'
import { askAssistant, useLive } from './live'
import { visitCode } from './router'
import { newDraft, StoreContext, useMessage, useProblem, type Draft, type Outcome, type Store } from './store'
import { Button } from './ui/controls'
import { CustomerLoading } from './ui/Loading'
import { TopBar } from './ui/TopBar'
import { remember } from './ui/Photo'

// The customer's side of the real site.

const DRAFT = 'jr-draft-2'

function loadDraft(): Draft {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT)!)
    if (saved?.key && saved.details) return saved
  } catch { /* first visit, or storage is off */ }
  return newDraft()
}

export function LiveStore({ route, children }: { route: string; children: ReactNode }) {
  const { tx } = useLang()
  const code = visitCode(route)
  // No timer: a forgotten open page would keep the database awake.
  const { state, now, loaded, failure, setFailure, sending, refresh, post, postPhoto } = useLive('/api/booking', route, code)
  const [draft, setDraftState] = useState(loadDraft)
  const { message, notify, settle } = useMessage()
  const explain = useProblem()

  // New data means that the signal is back.
  useEffect(() => { if (state) settle() }, [state, settle])

  useEffect(() => {
    try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)) } catch { /* storage is off */ }
  }, [draft])

  const finish = useCallback((reply: Reply | string, done?: string): Outcome => {
    if (typeof reply === 'string') {
      // Stays on screen: a customer who looked away must not think it was sent.
      if (reply !== 'busy') notify(explain('offline'), true)
      return { ok: false, problem: 'offline' }
    }
    if (reply.problem) {
      notify(explain(reply.problem))
      return { ok: false, problem: reply.problem }
    }
    if (done) notify(done)
    return { ok: true, code: reply.code! }
  }, [notify, explain])

  const act = useCallback(async (input: CustomerAction, done?: string) => {
    settle()
    return finish(await post(input, (r) => r.code ?? ('code' in input ? input.code : null)), done)
  }, [post, settle, finish])

  const addPhoto = useCallback(async (visit: string, picture: Blob) => {
    settle()
    const id = newCode(24)
    remember(id, picture)
    let reply = await postPhoto(visit, id, picture)
    // Once more by itself: the same number never saves a second copy.
    if (reply === 'offline') reply = await postPhoto(visit, id, picture)
    return finish(reply)
  }, [postPhoto, settle, finish])

  const value = useMemo<Store | null>(
    () => state && {
      state,
      now,
      draft,
      setDraft: (change) => setDraftState((d) => ({ ...d, ...change })),
      clearDraft: () => setDraftState(newDraft()),
      act,
      addPhoto,
      ask: askAssistant,
      sending,
      message,
      notify,
    },
    [state, now, draft, act, addPhoto, sending, message, notify],
  )

  if (value && (!code || code === loaded)) return <StoreContext value={value}>{children}</StoreContext>
  if (!failure) return <CustomerLoading kind={code ? 'visit' : ['hora', 'datos', 'revisar', 'llamada', 'privacidad'].includes(route) ? 'step' : 'start'} />
  return <Plain><NoSignal retry={() => { setFailure(null); void refresh() }}>{tx('No pudimos abrir la página. Revise su señal.', 'We could not open the page. Check your signal.')}</NoSignal></Plain>
}

/** For when there is no data to show. */
export const Plain = ({ children }: { children: ReactNode }) => (
  <>
    <TopBar />
    <main className="mx-auto max-w-[37.5rem] px-4 pt-10">{children}</main>
  </>
)

export function NoSignal({ retry, children }: { retry: () => void; children: ReactNode }) {
  const { tx } = useLang()
  return (
    <div role="alert">
      <h1>{tx('No hay conexión', 'No connection')}</h1>
      <p className="mt-1.5 mb-6 text-soft">{children}</p>
      <Button onClick={retry}>{tx('Intentar otra vez', 'Try again')}</Button>
    </div>
  )
}
