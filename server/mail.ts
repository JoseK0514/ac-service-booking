// Sends email with Resend.

export interface Mail {
  to: string[]
  subject: string
  text: string
  /** The same key never sends twice, even when an answer gets lost. Resend remembers it for 24 hours. */
  key?: string
  /** Sends later, at this time. */
  at?: number
}
export interface Mailer {
  /** Returns the email's number at Resend. */
  send: (mail: Mail) => Promise<string>
  /** Stops an email that was scheduled. */
  cancel: (id: string) => Promise<void>
}

export class MailError extends Error {
  /** True when trying again later can work. */
  again: boolean
  constructor(status: number) {
    super(`Resend answered ${status}`)
    this.again = status === 409 || status === 429 || status >= 500
  }
}

export function resend(env: Record<string, string | undefined>): Mailer | null {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = env
  if (!key || !from) return null
  const post = async (path: string, body?: object, headers = {}) => {
    const response = await fetch(`https://api.resend.com/emails${path}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', ...headers },
      ...(body && { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) throw new MailError(response.status)
    return (await response.json()) as { id: string }
  }
  return {
    send: async ({ key: once, at, ...mail }) =>
      (await post('', { from, ...mail, ...(at && { scheduled_at: new Date(at).toISOString() }) }, once ? { 'idempotency-key': once } : {})).id,
    cancel: async (id) => void (await post(`/${encodeURIComponent(id)}/cancel`)),
  }
}
