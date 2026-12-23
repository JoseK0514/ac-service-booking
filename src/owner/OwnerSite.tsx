import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { OwnerAction } from '../domain/owner'
import { useLang } from '../lang'
import { useLive } from '../live'
import { NoSignal, Plain } from '../LiveStore'
import { Message } from '../Message'
import { replace } from '../router'
import { StoreContext, useMessage, useOwnerProblem, type OwnerStore } from '../store'
import { OwnerLoading, setInside } from '../ui/Loading'
import { canSaveDevice } from './auth'
import { Owner } from './Owner'
import { OpenLink, SaveDevice, SignIn } from './SignIn'

// The owner's side of the real site. Customers' phones never download this file.

const MINUTE = 60_000
/** Stops asking for news when nobody has touched the page for this long, so the database can sleep. */
const IDLE = 10 * MINUTE

export default function OwnerSite({ route }: { route: string }) {
  const { tx } = useLang()
  /** The last sign of someone at the page. */
  const touched = useRef(Date.now())
  // Someone who has Today in front of them needs no second email. A phone left open on a table does.
  const looking = useCallback(() => route === 'hoy' && document.visibilityState === 'visible' && Date.now() - touched.current < MINUTE, [route])
  // Before useLive, so coming back to the page counts before it asks for news.
  useEffect(() => {
    const touch = () => { if (document.visibilityState === 'visible') touched.current = Date.now() }
    const events = ['pointerdown', 'keydown', 'visibilitychange']
    for (const e of events) document.addEventListener(e, touch)
    return () => { for (const e of events) document.removeEventListener(e, touch) }
  }, [])
  const { state, now, failure, setFailure, mailFailing, sending, refresh, post } = useLive('/api/owner', route, null, looking)
  const { message, notify, settle } = useMessage()
  const explain = useOwnerProblem()
  const [offer, setOffer] = useState(false)
  const token = route.match(/^entrar-(\w+)$/)?.[1]

  // New data means that the signal is back.
  useEffect(() => { if (state) settle() }, [state, settle])

  useEffect(() => { if (failure === 'signed-out') setInside(false); else if (state) setInside(true) }, [failure, state])

  // New requests appear while the page is open.
  useEffect(() => {
    const id = setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - touched.current < IDLE) void refresh() }, MINUTE)
    return () => clearInterval(id)
  }, [refresh])

  const save = useCallback(async (input: OwnerAction, done?: string) => {
    // The button already shows it. The words are for a slow signal.
    const slow = setTimeout(() => notify(tx('Guardando', 'Saving'), true), 1200)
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

  const value = useMemo<OwnerStore | null>(() => state && { state, now, mailFailing, sending, message, notify, save }, [state, now, mailFailing, sending, message, notify, save])
  const enter = () => { setFailure(null); void refresh() }

  if (token) return <OpenLink token={token} onRetry={() => replace('hoy')} onDone={async () => { setOffer(await canSaveDevice()); setFailure(null); replace('hoy') }} />
  if (failure === 'signed-out') return <SignIn onDone={enter} />
  if (!value) return failure ? <Plain><NoSignal retry={enter}>{tx('No pudimos abrir tu agenda. Revisa tu señal.', 'We could not open your schedule. Check your signal.')}</NoSignal></Plain> : <OwnerLoading />
  if (offer) return <SaveDevice onDone={() => setOffer(false)} />
  return (
    <StoreContext value={value}>
      <Owner route={route} />
      <Message />
    </StoreContext>
  )
}
