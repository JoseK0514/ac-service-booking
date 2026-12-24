import type pg from 'pg'
import { instructions } from '../src/domain/assistant.ts'
import { expire } from '../src/domain/bookings.ts'
import { customerView } from '../src/domain/customer.ts'
import { guard, json, readBody, readFresh, Refused } from './api.ts'
import { readQuestion } from './input.ts'
import { Flood, type Limits } from './limits.ts'
import type { Model } from './model.ts'

/**
 * One address for the assistant: POST sends the talk so far and gets one answer.
 * The model is told what customerView gives a visitor without a private link, so it cannot repeat anything about a person.
 * Questions and answers are not saved or written to the log.
 */
export const createAssistantApi = (pool: pg.Pool, model: Model, clock = Date.now, limits: Limits | null = null) =>
  guard(async (request) => {
    const turns = await readBody(request, readQuestion)
    const now = clock()
    const view = customerView(expire(await readFresh(pool, now), now), null, now)
    if (!view.settings.assistant) throw new Refused(404, 'off')
    try { await limits?.ask(pool, request.headers, now) } catch (error) {
      if (!(error instanceof Flood)) throw error
      console.error('assistant: too many questions from', error.message)
      throw new Refused(429, 'busy')
    }
    try {
      return json({ text: await model(instructions(view, now), turns) })
    } catch (error) {
      console.error('assistant:', error instanceof Error ? error.message : 'unknown error')
      throw new Refused(503, 'down')
    }
  })
