import type pg from 'pg'
import { expire, type Problem } from '../src/domain/bookings.ts'
import { customerAct, customerView } from '../src/domain/customer.ts'
import type { State } from '../src/domain/types.ts'
import { read, run } from './data.ts'
import { BadInput, readAction } from './input.ts'

/** What every reply to a customer holds. "problem" means that nothing was saved. */
export interface Reply { now: number; state: State; code?: string; problem?: Problem }

const MAX_BODY = 20_000
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

/** One address for customers: GET reads, POST does one thing from src/domain/customer.ts. */
export const createApi = (pool: pg.Pool, clock = Date.now) =>
  async (request: Request): Promise<Response> => {
    try {
      const now = clock()
      const view = async (code: string | null, extra: Partial<Reply> = {}) => json({ now, state: customerView(expire(await read(pool), now), code, now), ...extra } satisfies Reply)

      // The private code travels in a header, so it stays out of address logs.
      if (request.method === 'GET') return await view(request.headers.get('x-visit'))
      if (request.method !== 'POST') return json({ error: 'method' }, 405)
      if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'type' }, 415)

      const body = await request.text()
      if (body.length > MAX_BODY) return json({ error: 'size' }, 413)
      let input
      try { input = readAction(JSON.parse(body)) } catch (error) {
        if (error instanceof BadInput || error instanceof SyntaxError) return json({ error: 'input' }, 400)
        throw error
      }
      const result = await run(pool, (state, t) => customerAct(state, input, t), now)
      if (result.ok) return await view(result.job.code, { code: result.job.code })
      return await view('code' in input ? input.code : null, { problem: result.problem })
    } catch (error) {
      // The message only. Database errors can carry a customer's details in other fields.
      console.error('booking api:', error instanceof Error ? error.message : 'unknown error')
      return json({ error: 'server' }, 500)
    }
  }
