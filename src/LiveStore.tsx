import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import mark from './assets/logo-mark.webp'
import type { Reply } from '../server/api'
import { newCode } from './domain/bookings'
import type { CustomerAction } from './domain/customer'
import { LangSwitch, useLang } from './lang'
import { useLive } from './live'
import { visitCode } from './router'
import { newDraft, StoreContext, useMessage, useProblem, type Draft, type Outcome, type Store } from './store'
import { Button } from './ui/controls'
import { remember } from './ui/Photo'

// The customer's side of the real site.

const DRAFT = 'jr-draft-1'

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
      sending,
      message,
      notify,
    },
    [state, now, draft, act, addPhoto, sending, message, notify],
  )

  if (value && (!code || code === loaded)) return <StoreContext value={value}>{children}</StoreContext>
  return (
    <Plain>
      {failure ? (
        <NoSignal retry={() => { setFailure(null); void refresh() }}>{tx('No pudimos abrir la página. Revise su señal.', 'We could not open the page. Check your signal.')}</NoSignal>
      ) : <p role="status" className="text-lg text-frost">{tx('Buscando las horas disponibles', 'Looking for open times')}</p>}
    </Plain>
  )
}

/** A black page with the logo, for when there is no data to show. */
export const Plain = ({ children }: { children: ReactNode }) => (
  <div className="on-dark min-h-dvh bg-night text-white">
    <div className="mx-auto max-w-2xl px-4 py-3">
      <div className="flex items-center justify-between"><img src={mark} alt="JR Climate Solutions" width={610} height={173} className="h-8 w-auto" /><LangSwitch /></div>
      <main className="mt-16">{children}</main>
    </div>
  </div>
)

export function NoSignal({ retry, children }: { retry: () => void; children: ReactNode }) {
  const { tx } = useLang()
  return (
    <div role="alert">
      <h1 className="text-[min(1.875rem,9vw)]">{tx('No hay conexión', 'No connection')}</h1>
      <p className="mb-6 mt-2 text-lg text-frost">{children}</p>
      <Button onClick={retry}>{tx('Intentar otra vez', 'Try again')}</Button>
    </div>
  )
}
