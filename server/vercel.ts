import { attachDatabasePool } from '@vercel/functions'
import pg from 'pg'

/** One pool per function on Vercel. Closes idle connections before Vercel pauses the server, so the database can sleep. */
export function vercelPool() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
  attachDatabasePool(pool)
  return pool
}
