import { attachDatabasePool } from '@vercel/functions'
import pg from 'pg'

/** One pool per function on Vercel. Closes idle connections before Vercel pauses the server, so the database can sleep. */
export function vercelPool(connectionString = process.env.DATABASE_URL) {
  const pool = new pg.Pool({
    connectionString,
    max: 5,
    // The database sleeps when idle and needs a few seconds to wake. Past 15, say so instead of leaving the page waiting.
    connectionTimeoutMillis: 15_000,
    keepAlive: true,
  })
  // Neon closes connections when it restarts. Without a listener, one closed while idle stops the whole server.
  // The pool replaces it on the next request.
  pool.on('error', (error) => console.error('Idle database connection closed:', (error as { code?: string }).code ?? error.name))
  attachDatabasePool(pool)
  return pool
}
