import { passkeyClient } from '@better-auth/passkey/client'
import { createAuthClient } from 'better-auth/client'
import { magicLinkClient } from 'better-auth/client/plugins'

// The owner's sign-in, as seen from the browser. server/auth.ts decides who gets in.

const client = /* @__PURE__ */ createAuthClient({ baseURL: location.origin, plugins: [/* @__PURE__ */ passkeyClient(), /* @__PURE__ */ magicLinkClient()] })

/** "stale": signed in more than a day ago. Saving a device asks for a recent sign-in. */
export type Answer = 'ok' | 'refused' | 'offline' | 'too-many' | 'stale'

async function ask(work: () => Promise<{ error?: { status?: number; code?: string } | null } | undefined>): Promise<Answer> {
  try {
    const error = (await work())?.error
    if (!error) return 'ok'
    if (error.status === 429) return 'too-many'
    if (error.code === 'SESSION_NOT_FRESH') return 'stale'
    return error.status && error.status < 500 ? 'refused' : 'offline'
  } catch {
    return 'offline'
  }
}

export const enterWithDevice = () => ask(() => client.signIn.passkey())
export const sendLink = (email: string) => ask(() => client.signIn.magicLink({ email }))
/** Without a redirect address, a wrong or used link answers with a redirect. It counts as refused. */
export async function openLink(token: string): Promise<Answer> {
  try {
    const response = await fetch(`/api/auth/magic-link/verify?token=${encodeURIComponent(token)}`, { redirect: 'manual', signal: AbortSignal.timeout(15_000) })
    return response.ok ? 'ok' : response.status === 429 ? 'too-many' : response.status >= 500 ? 'offline' : 'refused'
  } catch {
    return 'offline'
  }
}

const deviceName = () => ['iPhone', 'iPad', 'Android', 'Mac', 'Windows'].find((n) => navigator.userAgent.includes(n)) ?? ''
export const saveDevice = () => ask(() => client.passkey.addPasskey({ name: deviceName() }))
export const canSaveDevice = async () => (await window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.().catch(() => false)) ?? false

export interface Device { id: string; name?: string | null; createdAt: Date | string }
export async function devices(): Promise<Device[] | null> {
  const reply = await client.$fetch<Device[]>('/passkey/list-user-passkeys').catch(() => null)
  return reply?.data ?? null
}

/** For a lost phone. The other sessions close first, so a failure halfway leaves the device on the list. */
export async function removeDevice(id: string): Promise<Answer> {
  const closed = await ask(() => client.revokeOtherSessions())
  return closed === 'ok' ? ask(() => client.passkey.deletePasskey({ id })) : closed
}
export const signOut = () => ask(() => client.signOut())
