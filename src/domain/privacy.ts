import { newCode } from './bookings.ts'
import { forget, owes } from './invoices.ts'
import { at } from './time.ts'
import type { Job, State } from './types.ts'

// Removes what identifies a customer. The work, its date and its price stay for the owner's records.

export const KEEP_CHOICES = [6, 12, 24, 60] as const
const MONTH = 30.44 * 86400_000

/** Already without a customer. Blocks never had one. */
export const isErased = (job: Job) => job.status !== 'blocked' && !job.name && !job.phone
/** The owner closes a visit before erasing its customer. */
export const canErase = (job: Job) => ['completed', 'noshow', 'declined', 'withdrawn', 'canceled'].includes(job.status) && !isErased(job)

/** The new code closes the private link. */
export const erase = (job: Job, who: 'owner' | 'system', now: number): Job => ({
  ...job,
  name: '', phone: '', address: '', area: '', landmark: '', floor: null, gate: false,
  pin: '', note: '', bestTime: '', photos: [], sent: [],
  code: newCode(),
  key: '',
  history: [...job.history, { at: now, who, what: { es: 'Se borraron los datos del cliente.', en: 'The customer’s details were erased.' } }],
})

const lastActivity = (job: Job) => Math.max(job.createdAt, ...job.slots.map((s) => at(s.date, s.end)), ...job.history.map((h) => h.at))

/** Erases one customer, in the job and in its invoices. */
export const eraseJob = (state: State, job: Job, who: 'owner' | 'system', now: number): State => ({
  ...state,
  jobs: state.jobs.map((j) => (j.id === job.id ? erase(job, who, now) : j)),
  invoices: forget(state.invoices, [job.id]),
})

/** Erases customers whose last activity is older than the owner's limit. Returns the same state when there are none. */
export function eraseOld(state: State, now: number, months = state.settings.keepMonths): State {
  if (!months) return state
  const paid = (j: Job) => Math.max(0, ...state.invoices.filter((i) => i.job === j.id).flatMap((i) => [...i.payments.map((p) => p.on), i.issued ?? '1970-01-01']).map((day) => at(day, 0)))
  // Someone who owes money stays until the owner records the payment or voids the invoice.
  const old = (j: Job) => j.status !== 'blocked' && !isErased(j) && !owes(state, j.id) && Math.max(lastActivity(j), paid(j)) < now - months * MONTH
  if (!state.jobs.some(old)) return state
  // A request nobody closed would stay on the owner's list without a name, so it closes too.
  const closed = (j: Job): Job => (['late', 'followup', 'call', 'offered', 'requested'].includes(j.status) ? { ...j, status: 'declined', proposal: null, replyBy: null } : j)
  return state.jobs.filter(old).reduce((next, j) => eraseJob(next, closed(j), 'system', now), state)
}
