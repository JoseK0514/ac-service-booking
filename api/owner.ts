import { createOwnerApi } from '../server/api.ts'
import { siteAuth } from '../server/site.ts'
import { vercelPool } from '../server/vercel.ts'

// The address /api/owner on Vercel. Locally, server/dev.ts does the same job.

const pool = vercelPool()
export default { fetch: createOwnerApi(pool, siteAuth(pool, process.env)) }
