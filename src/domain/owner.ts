import { cancel, confirm, copyWeek, decline, edit, expire, finish, jobMinutes, markSent, moveForOutage, offer, publishWeek, quickAdd, schedule, setQuote, type Problem, type Result } from './bookings.ts'
import { invoiceAct, owes, type InvoiceAction } from './invoices.ts'
import { priceFor, priceLine } from './pricing.ts'
import { canErase, eraseJob, eraseOld, isErased } from './privacy.ts'
import { options } from './schedule.ts'
import { addDays, at, dateOf } from './time.ts'
import type { Job, Lang, QuoteResult, Service, Settings, Slot, State } from './types.ts'

// Everything the owner can do. The server and the example preview both use this file.

export type JobFields = Partial<Pick<Job, 'name' | 'phone' | 'address' | 'area' | 'landmark' | 'note' | 'pin'>> & { service?: string }
export type Business = Pick<Settings, 'phone' | 'license' | 'urgentHours' | 'towns' | 'replyBefore' | 'replyBy' | 'replyNextDay' | 'travel' | 'keepMonths'>

/** "opening" is the time the owner was looking at. If the customer moved it since, nothing is saved. */
export type OwnerAction =
  | { action: 'confirm' | 'decline' | 'cancel'; id: string; opening: string }
  | { action: 'keep' | 'erase'; id: string }
  | { action: 'offer' | 'schedule'; id: string; opening: string }
  | { action: 'finish'; id: string; outcome: 'completed' | 'noshow' }
  | { action: 'quote'; id: string; quote: QuoteResult }
  | { action: 'edit'; id: string; fields: JobFields }
  | { action: 'sent'; id: string; message: string }
  | { action: 'add'; key: string; kind: 'block' | 'visit'; opening: string; name: string; phone: string }
  | { action: 'outage'; ids: string[] }
  | { action: 'draft' | 'copy' | 'discard'; week: string }
  | { action: 'day'; week: string; date: string; slots: Slot[] }
  | { action: 'publish'; week: string; slots: Slot[] }
  | { action: 'service'; service: Service; lang: Lang }
  | { action: 'business'; business: Business }
  | InvoiceAction

export type OwnerResult = { ok: true; state: State } | { ok: false; problem: Problem }

const no = (problem: Problem) => ({ ok: false as const, problem })

/** The time on the owner's screen: the new one when the customer asked for a change. */
export const openingOf = (job: Job) => (job.proposal?.by === 'customer' ? job.proposal.slots : job.slots)[0]?.id ?? ''

export function ownerAct(input: State, a: OwnerAction, now: number): OwnerResult {
  const state = expire(input, now)
  const ok = (next: State): OwnerResult => ({ ok: true, state: next })
  // A phone that lost our answer sends the same thing again. Say yes without doing it twice.
  const done = ok(state)
  const known = (ids: string[]) => ids.every((id) => state.settings.towns.some((t) => t.id === id))

  if ('id' in a) return onJob(state, a, now)
  switch (a.action) {
    case 'add': {
      if (state.jobs.some((j) => j.key === a.key)) return done
      const slot = state.published.find((s) => s.id === a.opening)
      if (!slot || at(slot.date, slot.end) <= now) return no('taken')
      return quickAdd(state, { key: a.key, kind: a.kind, slots: [slot], name: a.name, phone: a.phone }, now)
    }
    case 'outage':
      return ok(moveForOutage(state, a.ids, now))
    case 'draft':
      return state.drafts[a.week] ? done : ok(withDraft(state, a.week, state.published.filter(inWeek(a.week))))
    case 'copy':
      return ok(copyWeek(state, addDays(a.week, -7), a.week))
    case 'discard':
      return ok(withDraft(state, a.week, null))
    case 'day': {
      const draft = state.drafts[a.week]
      if (!draft || !known(a.slots.map((s) => s.town))) return no('not-allowed')
      return ok(withDraft(state, a.week, [...draft.filter((s) => s.date !== a.date), ...a.slots]))
    }
    case 'publish':
      // Publishes what the owner saw in the preview, even if another device changed the draft since.
      return !known(a.slots.map((s) => s.town)) ? no('not-allowed') : ok(publishWeek(withDraft(state, a.week, a.slots), a.week, now))
    case 'service':
      return !known(Object.keys(a.service.townAmounts)) ? no('not-allowed') : ok(saveService(state, a.service, a.lang, now))
    case 'business': {
      // Towns can be turned off, never dropped: old visits still name them.
      const { towns } = a.business
      if (!state.settings.towns.every((t) => towns.some((x) => x.id === t.id)) || !towns.some((t) => t.on)) return no('not-allowed')
      return ok(eraseOld({ ...state, settings: { ...state.settings, ...a.business } }, now))
    }
    default:
      return invoiceAct(state, a, now)
  }
}

function onJob(state: State, a: Extract<OwnerAction, { id: string }>, now: number): Result {
  const job = state.jobs.find((j) => j.id === a.id)
  if (!job) return no('not-allowed')
  const done: Result = { ok: true, state, job }
  const asked = job.proposal?.by === 'customer'

  switch (a.action) {
    case 'confirm':
      if (openingOf(job) !== a.opening) return no('not-allowed')
      return job.status === 'confirmed' && !asked ? done : confirm(state, job.id, now)
    case 'keep':
      if (job.status !== 'confirmed') return no('not-allowed')
      return asked ? decline(state, job.id, now) : done
    case 'decline':
      if (job.status === 'declined') return done
      return job.status === 'confirmed' || openingOf(job) !== a.opening ? no('not-allowed') : decline(state, job.id, now)
    case 'cancel':
      if (job.status === 'canceled') return done
      return !['confirmed', 'blocked'].includes(job.status) || openingOf(job) !== a.opening ? no('not-allowed') : cancel(state, job.id, 'owner', now)
    case 'offer':
    case 'schedule': {
      // The customer asked for another time. The owner answers that first.
      if (asked) return no('not-allowed')
      if (a.action === 'offer' ? job.proposal?.slots[0].id === a.opening : job.status === 'confirmed' && job.slots[0].id === a.opening) return done
      const slot = state.published.find((s) => s.id === a.opening)
      const choice = slot && options(state, { town: slot.town, minutes: jobMinutes(state, job), now, owner: true, exceptJob: job.id }).find((o) => o.slots[0].id === slot.id)
      if (!choice?.free) return no('taken')
      return (a.action === 'offer' ? offer : schedule)(state, job.id, choice.slots, now)
    }
    case 'erase': {
      if (isErased(job)) return done
      if (!canErase(job)) return no('not-allowed')
      if (owes(state, job.id)) return no('not-allowed')
      return { ok: true, state: eraseJob(state, job, 'owner', now), job }
    }
    case 'finish':
      if (job.status === a.outcome) return done
      return job.status === 'confirmed' && job.slots[0].date > dateOf(now) ? no('not-allowed') : finish(state, job.id, a.outcome, now)
    case 'quote':
      return job.quote === a.quote ? done : setQuote(state, job.id, a.quote, now)
    case 'edit': {
      if (isErased(job)) return no('not-allowed')
      const { service } = a.fields
      // The price the customer saw belongs to one service.
      if (service !== undefined && (job.price || !state.settings.services.some((s) => s.id === service))) return no('not-allowed')
      return edit(state, job.id, a.fields, 'owner', now)
    }
    case 'sent': {
      const next = markSent(state, job.id, a.message)
      return { ok: true, state: next, job: next.jobs.find((j) => j.id === job.id)! }
    }
  }
}

const inWeek = (week: string) => (s: Slot) => s.date >= week && s.date < addDays(week, 7)

function withDraft(state: State, week: string, slots: Slot[] | null): State {
  const { [week]: _, ...drafts } = state.drafts
  return { ...state, drafts: slots ? { ...drafts, [week]: slots } : drafts }
}

/** Adds or replaces a service. Keeps a record when its price changes. */
function saveService(state: State, service: Service, lang: Lang, now: number): State {
  const { settings } = state
  const old = settings.services.find((s) => s.id === service.id)
  const describe = (s: Service) =>
    [priceLine(priceFor(s, 1, null), lang), ...Object.entries(s.townAmounts).map(([id, amount]) => `${settings.towns.find((t) => t.id === id)?.name}: ${amount}`)].join('. ')
  const [from, to] = [old ? describe(old) : '', describe(service)]
  return {
    ...state,
    settings: {
      ...settings,
      services: old ? settings.services.map((s) => (s === old ? service : s)) : [...settings.services, service],
      priceLog: old && from !== to ? [...settings.priceLog, { at: now, service: service.name[lang], from, to }] : settings.priceLog,
    },
  }
}

/** What the owner's screens receive. */
export const ownerView = (state: State, now: number): State => {
  const next = expire(state, now)
  return { ...next, offset: 0, jobs: next.jobs.map((j) => ({ ...j, key: '' })) }
}
