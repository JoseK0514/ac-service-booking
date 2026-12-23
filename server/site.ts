import type pg from 'pg'
import { createAlerts, type AlertOptions } from './alerts.ts'
import { createAuth, LINK_MINUTES } from './auth.ts'
import { createLimits } from './limits.ts'
import { resend, type Mailer } from './mail.ts'

// Reads the settings for sign-in and email from the environment. README.md lists them.

type Env = Record<string, string | undefined>

/** Without an email service, a test site writes to its private server log. A live site fails, so the problem shows. */
function mailerOrLog(env: Env): Mailer | null {
  const mailer = resend(env)
  if (mailer || env.VERCEL_ENV === 'production') return mailer
  return { send: async ({ subject, at }) => { console.log(`Email to the owner${at ? `, for ${new Date(at).toISOString()}` : ''}: ${subject}`); return 'log' }, cancel: async () => console.log('Scheduled email to the owner stopped') }
}

const sendLink = (env: Env) => async (to: string, url: string) => {
  const mailer = resend(env)
  if (!mailer) {
    if (env.VERCEL_ENV === 'production') throw new Error('RESEND_API_KEY and EMAIL_FROM are missing')
    console.log(`Owner sign-in link: ${url}`)
    return
  }
  await mailer.send({
    to: [to],
    subject: 'Entra a tu agenda / Open your schedule',
    text: `Abre este enlace para entrar a tu agenda. Dura ${LINK_MINUTES} minutos y sirve una sola vez.\nOpen this link to see your schedule. It lasts ${LINK_MINUTES} minutes and works once.\n\n${url}\n\nSi no lo pediste, ignora este correo.\nIf you didn’t ask for it, ignore this email.`,
  })
}

function settings(env: Env) {
  const site = env.SITE_URL ?? (env.VERCEL_BRANCH_URL && `https://${env.VERCEL_BRANCH_URL}`)
  if (!site || !env.AUTH_SECRET || !env.OWNER_EMAIL) throw new Error('SITE_URL, AUTH_SECRET or OWNER_EMAIL is missing')
  return { site: new URL(site).origin, secret: env.AUTH_SECRET, owners: env.OWNER_EMAIL.split(',').map((e) => e.trim()).filter(Boolean) }
}

export const siteAuth = (pool: pg.Pool, env: Env) => createAuth({ pool, ...settings(env), sendLink: sendLink(env) })

export const siteLimits = (env: Env) => createLimits(settings(env).secret)

export function siteAlerts(pool: pg.Pool, env: Env, defer: AlertOptions['defer']) {
  const { site, owners } = settings(env)
  return createAlerts({ pool, site, owners, mailer: mailerOrLog(env), defer })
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
