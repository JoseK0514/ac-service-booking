import { useCallback, useEffect, useRef, useState } from 'react'
import type { Reply } from '../server/api'
import type { Turn } from './domain/assistant'
import type { State } from './domain/types'
import type { NoAnswer } from './store'

// Talks to the server for both sides. The customer's store and the owner's store use it.

/** An answer from the server that is not data, such as 401 when the owner has to sign in. */
class Refusal extends Error {
  status: number
  constructor(status: number) {
    super(`${status}`)
    this.status = status
  }
}

async function call(path: string, init: RequestInit, seconds = 15): Promise<Reply> {
  const response = await fetch(path, { ...init, signal: AbortSignal.timeout(seconds * 1000) })
  if (!response.ok) throw new Refusal(response.status)
  return response.json()
}
const why = (error: unknown) => (error instanceof Refusal && error.status === 401 ? 'signed-out' : 'offline')
export type Failure = 'signed-out' | 'offline'

/** One question to the assistant. It gets more time than a page, because the answer is written on the spot. */
export async function askAssistant(turns: Turn[]): Promise<{ text: string } | { error: NoAnswer }> {
  try {
    const response = await fetch('/api/assistant', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ turns }), signal: AbortSignal.timeout(45_000) })
    if (response.ok) return { text: String((await response.json()).text) }
    return { error: response.status === 429 ? 'busy' : 'down' }
  } catch {
    return { error: 'offline' }
  }
}

const nothing = () => false

/**
 * `screen` is the current address, and `code` the private link in it. Data loads again when they change.
 * `looking` says whether the owner has new requests in front of them.
 */
export function useLive(path: string, screen: string, code: string | null = null, looking: () => boolean = nothing) {
  const [state, setState] = useState<State | null>(null)
  /** The private link that the loaded data belongs to. */
  const [loaded, setLoaded] = useState<string | null>(null)
  const [failure, setFailure] = useState<Failure | null>(null)
  const [mailFailing, setMailFailing] = useState(false)
  const [tick, setTick] = useState(Date.now)
  const [sending, setSending] = useState(false)
  const busy = useRef(false)
  /** Counts requests, so a slow old answer never replaces a newer one. */
  const turn = useRef(0)

  const receive = useCallback((reply: Reply, link: string | null) => {
    const t = Date.now()
    // The server's clock decides, because a phone's clock can be wrong.
    setState({ ...reply.state, offset: reply.now - t })
    setTick(t)
    setLoaded(link)
    setMailFailing(reply.mailFailing ?? false)
    setFailure(null)
  }, [])

  const refresh = useCallback(async () => {
    if (busy.current) return
    const mine = ++turn.current
    try {
      const reply = await call(path, { headers: { ...(code && { 'x-visit': code }), ...(looking() && { 'x-seen': '1' }) } })
      if (mine === turn.current) receive(reply, code)
    } catch (error) {
      if (mine === turn.current) setFailure(why(error))
    }
  }, [path, code, receive, looking])

  // Asks again on each new screen and when the person comes back to the page.
  useEffect(() => { void refresh() }, [refresh, screen])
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

  /** Sends something to save. "busy" means an earlier one is still on its way, so this tap does nothing. */
  const send = useCallback(async (request: () => Promise<Reply>, link: (reply: Reply) => string | null): Promise<Reply | Failure | 'busy'> => {
    if (busy.current) return 'busy'
    busy.current = true
    setSending(true)
    turn.current++
    try {
      const reply = await request()
      receive(reply, link(reply))
      return reply
    } catch (error) {
      if (why(error) === 'signed-out') setFailure('signed-out')
      return why(error)
    } finally {
      busy.current = false
      setSending(false)
    }
  }, [receive])

  /** Sends one action. */
  const post = useCallback((input: object, link: (reply: Reply) => string | null = () => null) =>
    send(() => call(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) }), link), [path, send])

  /** Sends one photo of a visit. It gets more time, because it weighs more. */
  const postPhoto = useCallback((visit: string, id: string, picture: Blob) =>
    send(() => call(`/api/photo?id=${id}`, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'x-visit': visit }, body: picture }, 60), () => visit), [send])

  return { state, now: tick + (state?.offset ?? 0), loaded, failure, setFailure, mailFailing, sending, refresh, post, postPhoto }
}
