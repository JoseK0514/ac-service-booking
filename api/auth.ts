import { originalAddress, siteAuth } from '../server/site.ts'
import { vercelPool } from '../server/vercel.ts'

// Every address under /api/auth on Vercel. vercel.json sends them here. Locally, server/dev.ts does the same job.

const auth = siteAuth(vercelPool(), process.env)
export default { fetch: (request: Request) => auth.handler(originalAddress(request)) }
