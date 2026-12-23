import { createApi } from '../server/api.ts'
import { vercelPool } from '../server/vercel.ts'

// The address /api/booking on Vercel. Locally, server/dev.ts does the same job.

export default { fetch: createApi(vercelPool()) }
