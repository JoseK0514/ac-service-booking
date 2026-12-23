import { useCallback, useEffect, useMemo, useState } from 'react'
import type { OwnerAction } from '../domain/owner'
import { useLang } from '../lang'
import { useLive } from '../live'
import { NoSignal, Plain } from '../LiveStore'
import { Message } from '../Message'
import { replace } from '../router'
import { StoreContext, useMessage, useOwnerProblem, type OwnerStore } from '../store'
import { canSaveDevice } from './auth'
import { Owner } from './Owner'
import { OpenLink, SaveDevice, SignIn } from './SignIn'

// The owner's side of the real site. Customers' phones never download this file.

const MINUTE = 60_000
/** Stops asking for news when nobody has touched the page for this long, so the database can sleep. */
const IDLE = 10 * MINUTE

export default function OwnerSite({ route }: { route: string }) {
  const { tx } = useLang()
  const { state, now, failure, setFailure, sending, refresh, post } = useLive('/api/owner', route)
  const { message, notify, settle } = useMessage()
  const explain = useOwnerProblem()
  const [offer, setOffer] = useState(false)
  const token = route.match(/^entrar-(\w+)$/)?.[1]

  // New data means that the signal is back.
  useEffect(() => { if (state) settle() }, [state, settle])

  // New requests appear while the page is open.
  useEffect(() => {
    let touched = Date.now()
    const touch = () => { touched = Date.now() }
    addEventListener('pointerdown', touch)
    addEventListener('keydown', touch)
    const id = setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - touched < IDLE) void refresh() }, MINUTE)
    return () => { clearInterval(id); removeEventListener('pointerdown', touch); removeEventListener('keydown', touch) }
  }, [refresh])

  const save = useCallback(async (input: OwnerAction, done?: string) => {
    const slow = setTimeout(() => notify(tx('Guardando', 'Saving'), true), 500)
    const reply = await post(input)
    clearTimeout(slow)
    if (reply === 'busy') return false
    settle()
    if (typeof reply === 'string') {
      if (reply === 'offline') notify(explain('offline'), true)
      return false
    }
    if (reply.problem) notify(explain(reply.problem))
    else if (done) notify(done)
    return !reply.problem
  }, [post, notify, settle, explain, tx])

  const value = useMemo<OwnerStore | null>(() => state && { state, now, sending, message, notify, save }, [state, now, sending, message, notify, save])
  const enter = () => { setFailure(null); void refresh() }

  if (token) return <Plain><OpenLink token={token} onRetry={() => replace('hoy')} onDone={async () => { setOffer(await canSaveDevice()); setFailure(null); replace('hoy') }} /></Plain>
  if (failure === 'signed-out') return <Plain><SignIn onDone={enter} /></Plain>
  if (!value) return <Plain>{failure ? <NoSignal retry={enter}>{tx('No pudimos abrir tu agenda. Revisa tu señal.', 'We could not open your schedule. Check your signal.')}</NoSignal> : <p role="status" className="text-lg text-frost">{tx('Abriendo tu agenda', 'Opening your schedule')}</p>}</Plain>
  if (offer) return <Plain><SaveDevice onDone={() => setOffer(false)} /></Plain>
  return (
    <StoreContext value={value}>
      <Owner route={route} />
      <Message />
    </StoreContext>
  )
}
