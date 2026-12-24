import { attachDatabasePool } from '@vercel/functions'
import pg from 'pg'

/** One pool per function on Vercel. Closes idle connections before Vercel pauses the server, so the database can sleep. */
export function vercelPool(connectionString = process.env.DATABASE_URL) {
  const pool = new pg.Pool({
    connectionString,
    max: 5,
    // The database sleeps when idle and needs a few seconds to wake. Past 10, say so: the page itself gives up at 15.
    connectionTimeoutMillis: 10_000,
    keepAlive: true,
  })
  // Neon closes connections when it restarts. Without a listener, one closed while idle stops the whole server.
  // The pool replaces it on the next request.
  pool.on('error', (error) => console.error('Idle database connection closed:', (error as { code?: string }).code ?? error.name))
  // The listener above does not cover a connection in the middle of a booking. That request already fails and rolls back;
  // this keeps it from stopping the server for everyone else.
  pool.on('connect', (client) => client.on('error', () => {}))
  attachDatabasePool(pool)
  return pool
}
