import { attachDatabasePool } from '@vercel/functions'
import pg from 'pg'
import { createApi } from '../server/api.ts'

// The address /api/booking on Vercel. Locally, server/dev.ts does the same job.

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
// Closes idle connections before Vercel pauses the server, so the database can sleep.
attachDatabasePool(pool)

export default { fetch: createApi(pool) }
