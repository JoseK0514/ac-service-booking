import Anthropic from '@anthropic-ai/sdk'
import type { Turn } from '../src/domain/assistant.ts'

// The language model behind the assistant: a Claude model, reached through Neon's AI Gateway.
// Neon's prepaid credits pay for each answer, on the same account as the database.

/** Answers the last question of a talk. Throws when there is no answer to show. */
export type Model = (instructions: string, turns: Turn[]) => Promise<string>

/** Why there was no answer, without any of the customer's words. */
export class NoAnswer extends Error {}

/**
 * NEON_AI_GATEWAY_BASE_URL is the branch's gateway address and NEON_AI_GATEWAY_TOKEN a credential that may only call it.
 * ASSISTANT_MODEL names another model of the gateway.
 */
export function gatewayModel(env: Record<string, string | undefined>): Model {
  const model = env.ASSISTANT_MODEL || 'claude-opus-5-5'
  return async (instructions, turns) => {
    if (!env.NEON_AI_GATEWAY_TOKEN || !env.NEON_AI_GATEWAY_BASE_URL) throw new NoAnswer('no AI Gateway settings')
    const client = new Anthropic({ authToken: env.NEON_AI_GATEWAY_TOKEN, apiKey: null, baseURL: `${env.NEON_AI_GATEWAY_BASE_URL}/anthropic`, timeout: 20_000, maxRetries: 1 })
    try {
      const message = await client.messages.create({
        model,
        // Room for the model's own thinking. The instructions keep the answer to a few sentences.
        max_tokens: 2000,
        thinking: { type: 'adaptive' },
        output_config: { effort: 'low' },
        system: instructions,
        messages: turns.map((t) => ({ role: t.who === 'customer' ? 'user' as const : 'assistant' as const, content: t.text })),
      })
      const text = message.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('').trim()
      if (message.stop_reason !== 'end_turn' || !text) throw new NoAnswer(`stopped: ${message.stop_reason}`)
      return text
    } catch (error) {
      if (error instanceof NoAnswer) throw error
      // 429 also means that the credits ran out or the day's limit was reached.
      if (error instanceof Anthropic.APIError) throw new NoAnswer(`the AI Gateway answered ${error.status ?? 'nothing'}`)
      throw new NoAnswer(error instanceof Error ? error.name : 'unknown error')
    }
  }
}
