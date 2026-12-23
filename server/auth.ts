import { passkey } from '@better-auth/passkey'
import { betterAuth } from 'better-auth'
import { createAuthMiddleware } from 'better-auth/api'
import { magicLink } from 'better-auth/plugins/magic-link'
import type pg from 'pg'

// The owner's sign-in: a passkey (Face ID or fingerprint), or a one-time link by email.
// Customers never sign in. They use the private link of their visit.

export interface AuthOptions {
  pool: pg.Pool
  /** The address people open, such as https://example.com. Passkeys only work there. */
  site: string
  secret: string
  /** Only these emails can sign in. Taking one out closes its access at once. */
  owners: string[]
  sendLink: (email: string, url: string) => Promise<void>
}

export const LINK_MINUTES = 10
const DAY = 86400
/** Someone else may keep asking for links. The owner's inbox gets a few, and each one works. */
const MAX_LINKS = 5

export function createAuth({ pool, site, secret, owners, sendLink }: AuthOptions) {
  const allowed = owners.map((e) => e.trim().toLowerCase()).filter(Boolean)
  const isOwner = (email: unknown) => typeof email === 'string' && allowed.includes(email.trim().toLowerCase())

  const auth = betterAuth({
    appName: 'JR Climate Solutions',
    baseURL: site,
    basePath: '/api/auth',
    secret,
    database: pool,
    telemetry: { enabled: false },
    user: { modelName: 'auth_users' },
    account: { modelName: 'auth_accounts' },
    verification: { modelName: 'auth_links' },
    session: { modelName: 'auth_sessions', expiresIn: 30 * DAY, updateAge: DAY },
    // Kept in the database, because each server on Vercel has its own memory.
    rateLimit: { enabled: true, storage: 'database', modelName: 'auth_attempts', window: 60, max: 60 },
    advanced: {
      // Vercel writes this header itself. A visitor cannot fake it.
      ipAddress: { ipAddressHeaders: ['x-real-ip'] },
      // Written out, because the library turns both checks off during tests.
      disableOriginCheck: false,
      disableCSRFCheck: false,
    },
    hooks: {
      // Answers the same for every email, so nobody can find out which one is the owner's.
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-in/magic-link' && !isOwner(ctx.body?.email)) return ctx.json({ status: true })
      }),
    },
    databaseHooks: { user: { create: { before: async (user) => isOwner(user.email) } } },
    plugins: [
      magicLink({
        expiresIn: LINK_MINUTES * 60,
        storeToken: 'hashed',
        sendMagicLink: async ({ email, token }) => {
          const { rows } = await pool.query(`select count(*)::int as live from auth_links where identifier like 'magic-link:%' and "expiresAt" > now()`)
          if (rows[0].live > MAX_LINKS) return
          // Opens a page with a button. Mail scanners open links, and this one works only once.
          await sendLink(email, `${site}/#entrar-${token}`)
        },
      }),
      passkey({
        rpID: new URL(site).hostname,
        rpName: 'JR Climate Solutions',
        origin: site,
        authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
        schema: { passkey: { modelName: 'auth_passkeys' } },
      }),
    ],
  })

  return {
    handler: auth.handler,
    site,
    /** True when these request headers carry the owner's session. */
    async signedIn(headers: Headers) {
      const session = await auth.api.getSession({ headers })
      return isOwner(session?.user.email)
    },
    options: auth.options,
  }
}
export type Auth = ReturnType<typeof createAuth>
