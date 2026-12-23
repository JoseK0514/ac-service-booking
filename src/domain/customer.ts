import { answerOffer, blankJob, cancel, changePhotos, chooseTime, edit, requestCall, submit, type Problem, type Result } from './bookings.ts'
import { blankBilling } from './invoices.ts'
import { priceFor } from './pricing.ts'
import { heldBy } from './schedule.ts'
import { addDays, dateOf } from './time.ts'
import type { Details, Job, Lang, Price, State, UnitType } from './types.ts'

// Everything a customer can do and see. The server and the example preview both use this file.

export type CustomerAction =
  | { action: 'submit'; key: string; lang: Lang; service: string; town: string; units: number; unitType: UnitType | null; opening: string; details: Details; seenPrice: Price; trap: string }
  | { action: 'call'; key: string; lang: Lang; service: string | null; town: string; units: number; unitType: UnitType | null; name: string; phone: string; bestTime: string; trap: string }
  | { action: 'answer'; code: string; accept: boolean; opening: string }
  | { action: 'change'; code: string; opening: string }
  | { action: 'cancel'; code: string }
  | { action: 'edit'; code: string; pin: string }
  | { action: 'addPhoto' | 'removePhoto'; code: string; photo: string }

const ACTIVE: Job['status'][] = ['requested', 'late', 'offered', 'confirmed', 'followup', 'call']
const no = (problem: Problem): Result => ({ ok: false, problem })

/** The visit behind a private link. Blocks belong to the owner and have no page. */
export const visitOf = (state: State, code: string | null) => (code ? state.jobs.find((j) => j.code === code && j.status !== 'blocked') : undefined)

export function customerAct(state: State, input: CustomerAction, now: number): Result {
  const { settings } = state
  const slotsOf = (id: string) => state.published.filter((s) => s.id === id)

  // People cannot see this field. Only a program fills it.
  if ('trap' in input && input.trap) return no('refused')
  if (input.action === 'submit') {
    const { action: _, trap: __, details, opening, ...form } = input
    if (!settings.towns.some((t) => t.id === form.town && t.on)) return no('taken')
    return submit(state, { ...form, ...details, slots: slotsOf(opening) }, now)
  }
  if (input.action === 'call') {
    const { action: _, trap: __, ...form } = input
    const service = settings.services.find((s) => s.id === form.service && s.on)
    const town = settings.towns.some((t) => t.id === form.town && t.on) ? form.town : ''
    return requestCall(state, { ...form, service: service?.id ?? null, town, price: service ? priceFor(service, form.units, town || null) : null }, now)
  }

  const job = visitOf(state, input.code)
  if (!job) return no('not-allowed')
  // A phone that lost our answer sends the same thing again. Say yes without doing it twice.
  const done: Result = { ok: true, state, job }

  if (input.action === 'answer') {
    if (!job.proposal && input.accept && job.status === 'confirmed' && job.slots[0]?.id === input.opening) return done
    if (!job.proposal && !input.accept && (job.status === 'followup' || job.status === 'confirmed')) return done
    // The owner may have replaced the offer this customer is looking at.
    if (job.proposal && job.proposal.slots[0].id !== input.opening) return no('not-allowed')
    return answerOffer(state, job.id, input.accept, now)
  }
  if (input.action === 'change') {
    const asked = job.proposal?.by === 'customer' ? job.proposal.slots : job.status === 'requested' ? job.slots : []
    if (asked[0]?.id === input.opening) return done
    const slots = slotsOf(input.opening)
    return slots.length ? chooseTime(state, job.id, slots, now) : no('taken')
  }
  if (input.action === 'cancel') return job.status === 'canceled' || job.status === 'withdrawn' ? done : cancel(state, job.id, 'customer', now)

  if (!ACTIVE.includes(job.status)) return no('not-allowed')
  if (input.action === 'edit') return edit(state, job.id, { pin: input.pin }, 'customer', now)
  return changePhotos(state, job.id, input.photo, input.action === 'addPhoto', now)
}

/**
 * The only data that leaves the server for a customer: open times, anonymous busy
 * times and the one visit that belongs to the private link.
 */
export function customerView(state: State, code: string | null, now: number): State {
  const own = visitOf(state, code)
  const today = dateOf(now)
  const last = addDays(today, state.settings.weeksAhead * 7)
  const soon = (s: { date: string }) => s.date >= today && s.date <= last
  const busy = state.jobs
    .filter((j) => j !== own)
    .flatMap(heldBy)
    .filter(soon)
    .map(({ date, start, end }) => ({ id: '', date, town: '', start, end }))
  const { settings } = state
  // Drafts and reminders belong to the owner.
  const invoices = state.invoices.filter((i) => i.job === own?.id && i.status !== 'draft').map((i) => ({ ...i, reminded: null, createdAt: 0 }))
  return {
    offset: 0,
    settings: {
      ...settings,
      towns: settings.towns.filter((t) => t.on || t.id === own?.town),
      services: settings.services.filter((s) => s.on || s.id === own?.service),
      priceLog: [],
      billing: invoices.length ? { ...settings.billing, taxRate: null, howToPay: '', days: null, firstNumber: 1 } : blankBilling(),
    },
    published: state.published.filter(soon),
    drafts: {},
    closed: state.closed.filter((date) => date >= today),
    jobs: [
      { ...blankJob(0, { status: 'blocked', slots: busy }), id: 'busy', code: '' },
      // The owner's notes and records stay on the server.
      ...(own ? [{ ...own, key: '', note: '', history: [], sent: [], quote: null, quoteAt: null }] : []),
    ],
    invoices,
  }
}
