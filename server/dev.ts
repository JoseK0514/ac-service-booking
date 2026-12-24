import { randomBytes } from 'node:crypto'
import type { ServerResponse } from 'node:http'
import pg from 'pg'
import { loadEnv, type Connect, type Plugin } from 'vite'
import { seed } from '../src/domain/seed.ts'
import { createApi, createOwnerApi, createPhotoApi } from './api.ts'
import { createAssistantApi } from './assistant.ts'
import { update } from './data.ts'
import { gatewayModel } from './model.ts'
import { startPostgres } from './postgres.ts'
import { siteAlerts, siteAuth } from './site.ts'

/** Uses DATABASE_URL from .env.local. Without it, starts a temporary database with example data. */
async function open(mode: string) {
  const url = process.env.DATABASE_URL ?? loadEnv(mode, process.cwd(), '').DATABASE_URL
  if (url) return new pg.Pool({ connectionString: url })
  const temporary = await startPostgres()
  process.once('exit', temporary.stop)
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => process.exit())
  const pool = new pg.Pool({ connectionString: temporary.url })
  pool.on('error', () => {}) // The database stops before the pool when the server closes.
  await update(pool, () => ({ ...seed(Date.now()), offset: 0 }))
  console.log(`\n  Temporary database with example data: ${temporary.url}\n`)
  return pool
}

type Api = (r: Request) => Promise<Response>

/** The same addresses that Vercel serves from api/. */
async function start(mode: string, host: string): Promise<Record<string, Api>> {
  const pool = await open(mode)
  // Without settings, anyone at this computer can ask for a link as this made-up owner. The link appears below.
  const env = { SITE_URL: `http://${host}`, AUTH_SECRET: randomBytes(32).toString('hex'), OWNER_EMAIL: 'dueno@example.com', ...loadEnv(mode, process.cwd(), ''), ...process.env }
  const auth = siteAuth(pool, env)
  const alerts = siteAlerts(pool, env, () => {})
  return { booking: createApi(pool, alerts), owner: createOwnerApi(pool, auth, alerts), photo: createPhotoApi(pool, auth), auth: auth.handler, assistant: createAssistantApi(pool, gatewayModel(env)) }
}

async function answer(api: Api, req: Connect.IncomingMessage, res: ServerResponse) {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk)
  const headers = Object.entries(req.headers).filter((h): h is [string, string] => typeof h[1] === 'string')
  const response = await api(new Request(`http://${req.headers.host}${req.originalUrl}`, { method: req.method, headers, ...(chunks.length && { body: Buffer.concat(chunks) }) }))
  res.writeHead(response.status, { ...Object.fromEntries(response.headers), 'set-cookie': response.headers.getSetCookie() })
  res.end(Buffer.from(await response.arrayBuffer()))
}

/** Runs the booking server inside `npm run dev` and `npm run preview`. */
export function bookingApi(): Plugin {
  let apis: Promise<Record<string, Api>> | undefined
  let mode = ''
  const use = (middlewares: Connect.Server) => {
    for (const name of ['booking', 'owner', 'photo', 'auth', 'assistant'])
      middlewares.use(`/api/${name}`, (req, res, next) => {
        apis ??= start(mode, req.headers.host!)
        apis.then((all) => answer(all[name], req, res)).catch(next)
      })
  }
  return {
    name: 'booking-api',
    configResolved: (config) => { mode = config.mode },
    configureServer: (server) => use(server.middlewares),
    configurePreviewServer: (server) => use(server.middlewares),
  }
}
