import { createAssistantApi } from '../server/assistant.ts'
import { gatewayModel } from '../server/model.ts'
import { siteLimits } from '../server/site.ts'
import { vercelPool } from '../server/vercel.ts'

// The address /api/assistant on Vercel. Locally, server/dev.ts does the same job.

const pool = vercelPool()
export default { fetch: createAssistantApi(pool, gatewayModel(process.env), Date.now, siteLimits(process.env)) }
