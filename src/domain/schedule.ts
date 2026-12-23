import { addDays, at, dateOf, HOUR, minutesOf, weekday } from './time.ts'
import type { Job, Service, Settings, Slot, State } from './types.ts'

type Days = Pick<State, 'settings' | 'closed' | 'published'>

/** The usual days, plus any day with published hours, such as one Saturday. */
export const isWorkDay = (state: Days, date: string) =>
  !state.closed.includes(date) && (state.settings.workDays.includes(weekday(date)) || state.published.some((s) => s.date === date))

export function nextWorkDay(state: Days, date: string) {
  let next = addDays(date, 1)
  for (let i = 0; i < 60 && !isWorkDay(state, next); i++) next = addDays(next, 1)
  return next
}

export function replyDeadline(state: State, now: number) {
  const { replyBefore, replyBy, replyNextDay } = state.settings
  const today = dateOf(now)
  if (isWorkDay(state, today) && minutesOf(now) < replyBefore) return at(today, replyBy)
  return at(nextWorkDay(state, today), replyNextDay)
}

/** A late request can be confirmed until 6 PM the day before. After that the owner calls. */
export const lateCutoff = (slots: Slot[]) => at(addDays(slots[0].date, -1), 18 * 60)

/** Four hours counted from 8 AM to 8 PM, never past 6 PM the day before the visit. */
export function offerDeadline(now: number, slots: Slot[]) {
  let left = 4 * HOUR
  let t = now
  while (left > 0) {
    const open = at(dateOf(t), 8 * 60)
    const close = at(dateOf(t), 20 * 60)
    t = Math.max(t, open)
    const step = Math.min(left, Math.max(0, close - t))
    left -= step
    t = left > 0 ? at(addDays(dateOf(t), 1), 8 * 60) : t + step
  }
  return Math.min(t, lateCutoff(slots))
}

/** Windows a job keeps other people out of. A late request holds nothing. */
export function heldBy(job: Job): Slot[] {
  const own = ['requested', 'confirmed', 'blocked', 'completed'].includes(job.status) ? job.slots : []
  return job.proposal ? [...own, ...job.proposal.slots] : own
}

const overlap = (a: Slot, b: Slot) => a.date === b.date && a.start < b.end && b.start < a.end

/** Compares different jobs only, so one job can hold its old and new time together. */
export const holderOf = (state: State, slot: Slot, exceptJob?: string) =>
  state.jobs.find((job) => job.id !== exceptJob && heldBy(job).some((held) => overlap(held, slot)))

export const isFree = (state: State, slots: Slot[], exceptJob?: string) => slots.length > 0 && slots.every((s) => !holderOf(state, s, exceptJob))

export const visitMinutes = (service: Service, units: number) => service.minutes + (service.asksUnits ? service.extraUnitMinutes * (units - 1) : 0)

/**
 * Windows a visit needs from this start. The arrival window absorbs delays, so
 * starts only need work plus travel between them. Hours change each week, so no
 * closing time applies: the owner sees the length of a visit before confirming.
 */
export function slotsNeeded(day: Slot[], first: Slot, minutes: number, settings: Settings): Slot[] {
  const later = day.filter((s) => s.start > first.start).sort((a, b) => a.start - b.start)
  const taken = [first]
  for (const slot of later) {
    if (slot.start - first.start >= minutes + settings.travel) break
    taken.push(slot)
  }
  return taken
}

export interface Option {
  slots: Slot[]
  date: string
  start: number
  end: number
  free: boolean
}

export interface Search {
  minutes: number
  now: number
  /** The owner may use any future window. Customers need notice. */
  owner?: boolean
  exceptJob?: string
}

export function options(state: State, { minutes, now, owner, exceptJob }: Search): Option[] {
  const today = dateOf(now)
  const first = nextWorkDay(state, today)
  const last = addDays(today, state.settings.weeksAhead * 7)
  const deadline = replyDeadline(state, now)
  return state.published
    .filter((s) => !state.closed.includes(s.date))
    .filter((s) => (owner ? at(s.date, s.end) > now : s.date >= first && s.date <= last && at(s.date, s.start) > deadline))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
    .map((s) => {
      const slots = slotsNeeded(state.published.filter((d) => d.date === s.date), s, minutes, state.settings)
      return { slots, date: s.date, start: s.start, end: s.end, free: isFree(state, slots, exceptJob) }
    })
}
