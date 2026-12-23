import type pg from 'pg'
import { createAuth, LINK_MINUTES } from './auth.ts'

// Reads the owner's sign-in settings from the environment. README.md lists them.

type Env = Record<string, string | undefined>

/** Sends with Resend. Without a key, a test site writes the link to its private server log. */
const mailer = (env: Env) => async (to: string, url: string) => {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    if (env.VERCEL_ENV === 'production') throw new Error('RESEND_API_KEY and EMAIL_FROM are missing')
    console.log(`Owner sign-in link: ${url}`)
    return
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to,
      subject: 'Entra a tu agenda / Open your schedule',
      text: `Abre este enlace para entrar a tu agenda. Dura ${LINK_MINUTES} minutos y sirve una sola vez.\nOpen this link to see your schedule. It lasts ${LINK_MINUTES} minutes and works once.\n\n${url}\n\nSi no lo pediste, ignora este correo.\nIf you didn’t ask for it, ignore this email.`,
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error(`Resend answered ${response.status}`)
}

export function siteAuth(pool: pg.Pool, env: Env) {
  const site = env.SITE_URL ?? (env.VERCEL_BRANCH_URL && `https://${env.VERCEL_BRANCH_URL}`)
  if (!site || !env.AUTH_SECRET || !env.OWNER_EMAIL) throw new Error('SITE_URL, AUTH_SECRET or OWNER_EMAIL is missing')
  return createAuth({ pool, site: new URL(site).origin, secret: env.AUTH_SECRET, owners: env.OWNER_EMAIL.split(','), sendLink: mailer(env) })
}

/** Vercel may hand over the address after its rewrite, /api/auth?path=x. The sign-in needs /api/auth/x. */
export function originalAddress(request: Request): Request {
  const url = new URL(request.url)
  const path = url.searchParams.get('path')
  if (path === null) return request
  url.searchParams.delete('path')
  url.pathname = `/api/auth/${path}`
  return new Request(url, request)
}
