import { waitUntil } from '@vercel/functions'
import { createApi } from '../server/api.ts'
import { siteAlerts, siteLimits } from '../server/site.ts'
import { vercelPool } from '../server/vercel.ts'

// The address /api/booking on Vercel. Locally, server/dev.ts does the same job.

const pool = vercelPool()
export default { fetch: createApi(pool, siteAlerts(pool, process.env, waitUntil), Date.now, siteLimits(process.env)) }
