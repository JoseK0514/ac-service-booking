import type { ServerResponse } from 'node:http'
import pg from 'pg'
import { loadEnv, type Connect, type Plugin } from 'vite'
import { seed } from '../src/domain/seed.ts'
import { createApi } from './api.ts'
import { update } from './data.ts'
import { startPostgres } from './postgres.ts'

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

async function answer(api: (r: Request) => Promise<Response>, req: Connect.IncomingMessage, res: ServerResponse) {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk)
  const headers = Object.entries(req.headers).filter((h): h is [string, string] => typeof h[1] === 'string')
  const response = await api(new Request(`http://localhost${req.originalUrl}`, { method: req.method, headers, ...(chunks.length && { body: Buffer.concat(chunks) }) }))
  res.writeHead(response.status, Object.fromEntries(response.headers))
  res.end(await response.text())
}

/** Runs the booking server inside `npm run dev` and `npm run preview`. */
export function bookingApi(): Plugin {
  let api: Promise<(r: Request) => Promise<Response>> | undefined
  let mode = ''
  const use = (middlewares: Connect.Server) =>
    void middlewares.use('/api/booking', (req, res, next) => {
      api ??= open(mode).then((pool) => createApi(pool))
      api.then((run) => answer(run, req, res)).catch(next)
    })
  return {
    name: 'booking-api',
    configResolved: (config) => { mode = config.mode },
    configureServer: (server) => use(server.middlewares),
    configurePreviewServer: (server) => use(server.middlewares),
  }
}
