import { normalizePhone, normalizePin } from './contact.ts'
import { priceFor, samePrice } from './pricing.ts'
import { heldBy, isFree, lateCutoff, offerDeadline, options, replyDeadline, visitMinutes } from './schedule.ts'
import { addDays, at, dateOf } from './time.ts'
import { isTown } from './towns.ts'
import type { Details, Job, Lang, Price, QuoteResult, Slot, State, Text, UnitType } from './types.ts'

export type Problem = 'taken' | 'price-changed' | 'too-many' | 'phone' | 'not-allowed' | 'expired' | 'missing' | 'same-day' | 'photo' | 'refused' | 'amount'
export type Result = { ok: true; state: State; job: Job } | { ok: false; problem: Problem }

const fail = (problem: Problem): Result => ({ ok: false, problem })
const say = (es: string, en: string): Text => ({ es, en })
const letters = 'abcdefghjkmnpqrstuvwxyz23456789'
export const newCode = (length = 16) => Array.from(crypto.getRandomValues(new Uint8Array(length)), (n) => letters[n % letters.length]).join('')

const emptyDetails: Details = { name: '', phone: '', address: '', area: '', town: '', landmark: '', floor: null, gate: false }

export function blankJob(now: number, fields: Partial<Job>): Job {
  return {
    ...emptyDetails,
    id: newCode(8),
    code: newCode(),
    lang: 'es',
    key: '',
    status: 'requested',
    source: 'web',
    service: null,
    units: 1,
    unitType: null,
    slots: [],
    replyBy: null,
    proposal: null,
    price: null,
    pin: '',
    photos: [],
    note: '',
    bestTime: '',
    priority: false,
    quote: null,
    quoteAt: null,
    sent: [],
    createdAt: now,
    history: [],
    ...fields,
  }
}

function save(state: State, job: Job, now: number, who: Job['history'][number]['who'], what: Text): Result {
  const next = { ...job, history: [...job.history, { at: now, who, what }] }
  const exists = state.jobs.some((j) => j.id === job.id)
  return { ok: true, job: next, state: { ...state, jobs: exists ? state.jobs.map((j) => (j.id === job.id ? next : j)) : [...state.jobs, next] } }
}

const find = (state: State, id: string) => state.jobs.find((j) => j.id === id)

/** Releases holds past their deadline. Every action below runs on the result. */
export function expire(state: State, now: number): State {
  let next = state
  for (const job of state.jobs) {
    if (job.status === 'requested' && job.replyBy !== null && now >= job.replyBy) {
      const r = save(next, { ...job, status: 'late' }, now, 'system', say('Pasó la hora de contestar. Se liberó el horario.', 'The reply deadline passed. The time was released.'))
      if (r.ok) next = r.state
    } else if (job.proposal && now >= job.proposal.until) {
      const status = job.status === 'offered' ? 'followup' : job.status
      const r = save(next, { ...job, status, proposal: null }, now, 'system', say('Venció la hora propuesta.', 'The proposed time expired.'))
      if (r.ok) next = r.state
    }
  }
  return next
}

export interface Submission extends Details {
  lang?: Lang
  key: string
  service: string
  units: number
  unitType: UnitType | null
  slots: Slot[]
  seenPrice: Price
}

const OPEN = ['requested', 'late', 'offered', 'followup', 'call']

export function submit(input: State, form: Submission, now: number): Result {
  const state = expire(input, now)
  const repeated = state.jobs.find((j) => j.key === form.key)
  if (repeated) return { ok: true, state, job: repeated }

  const service = state.settings.services.find((s) => s.id === form.service && s.on)
  const phone = normalizePhone(form.phone)
  if (!service) return fail('not-allowed')
  if (!phone) return fail('phone')
  if (!form.name.trim() || !form.address.trim() || !isTown(form.town)) return fail('missing')
  if (state.jobs.filter((j) => j.phone === phone && OPEN.includes(j.status)).length >= 2) return fail('too-many')

  const price = priceFor(service, form.units)
  if (!samePrice(price, form.seenPrice)) return fail('price-changed')

  // Work out the windows again here. The list the customer saw may be old.
  const start = form.slots[0]
  const choice = start && options(state, { minutes: visitMinutes(service, form.units), now }).find((o) => o.slots[0].id === start.id)
  if (!choice?.free) return fail('taken')

  const { seenPrice: _, ...fields } = form
  const job = blankJob(now, { ...fields, phone, price, slots: choice.slots, replyBy: replyDeadline(state, now) })
  return save(state, job, now, 'customer', say('El cliente pidió la visita.', 'The customer requested the visit.'))
}

export function requestCall(input: State, form: Partial<Job> & { name: string; phone: string; key: string }, now: number): Result {
  const state = expire(input, now)
  const repeated = state.jobs.find((j) => j.key === form.key)
  if (repeated) return { ok: true, state, job: repeated }
  const phone = normalizePhone(form.phone)
  if (!phone) return fail('phone')
  if (!form.name.trim()) return fail('missing')
  if (state.jobs.filter((j) => j.phone === phone && OPEN.includes(j.status)).length >= 2) return fail('too-many')
  return save(state, blankJob(now, { ...form, phone, status: 'call', source: 'call', slots: [] }), now, 'customer', say('El cliente pidió una llamada.', 'The customer asked for a call.'))
}

/** Why Confirm is off, or null when the owner can confirm now. */
export function confirmBlock(state: State, job: Job, now: number): 'taken' | 'too-late' | null {
  if (job.status !== 'late') return null
  if (now >= lateCutoff(job.slots)) return 'too-late'
  return isFree(state, job.slots, job.id) ? null : 'taken'
}

export function confirm(input: State, id: string, now: number): Result {
  const state = expire(input, now)
  const job = find(state, id)
  if (!job) return fail('not-allowed')
  if (job.status === 'confirmed' && job.proposal?.by === 'customer')
    return save(state, { ...job, slots: job.proposal.slots, proposal: null }, now, 'owner', say('Aceptaste el cambio de hora.', 'You accepted the new time.'))
  if (job.status !== 'requested' && job.status !== 'late') return fail('not-allowed')
  const block = confirmBlock(state, job, now)
  if (block) return fail(block === 'taken' ? 'taken' : 'expired')
  return save(state, { ...job, status: 'confirmed', replyBy: null }, now, 'owner', say('Confirmaste la visita.', 'You confirmed the visit.'))
}

export function decline(input: State, id: string, now: number): Result {
  const state = expire(input, now)
  const job = find(state, id)
  if (!job) return fail('not-allowed')
  if (job.status === 'confirmed' && job.proposal?.by === 'customer')
    return save(state, { ...job, proposal: null }, now, 'owner', say('Mantuviste la hora original.', 'You kept the original time.'))
  if (!OPEN.includes(job.status)) return fail('not-allowed')
  return save(state, { ...job, status: 'declined', proposal: null, replyBy: null }, now, 'owner', say('Rechazaste la solicitud.', 'You declined the request.'))
}

/** Offers one time and holds it. A pending request lets go of its old time; a confirmed visit keeps it. */
export function offer(input: State, id: string, slots: Slot[], now: number): Result {
  const state = expire(input, now)
  const job = find(state, id)
  if (!job || !['requested', 'late', 'followup', 'confirmed', 'offered', 'call'].includes(job.status)) return fail('not-allowed')
  if (!isFree(state, slots, id)) return fail('taken')
  const until = offerDeadline(now, slots)
  if (until <= now) return fail('expired')
  const confirmed = job.status === 'confirmed'
  return save(
    state,
    { ...job, status: confirmed ? 'confirmed' : 'offered', slots: confirmed ? job.slots : [], replyBy: null, proposal: { by: 'owner', slots, until } },
    now,
    'owner',
    say('Propusiste otra hora.', 'You suggested another time.'),
  )
}

export function answerOffer(input: State, id: string, accept: boolean, now: number): Result {
  const state = expire(input, now)
  const job = find(state, id)
  if (!job?.proposal || job.proposal.by !== 'owner') return fail('expired')
  if (!accept)
    return save(state, { ...job, status: job.status === 'offered' ? 'followup' : job.status, proposal: null }, now, 'customer', say('El cliente rechazó la hora propuesta.', 'The customer rejected the suggested time.'))
  if (!isFree(state, job.proposal.slots, id)) return fail('taken')
  return save(state, { ...job, status: 'confirmed', slots: job.proposal.slots, proposal: null, replyBy: null }, now, 'customer', say('El cliente aceptó la hora. Visita confirmada.', 'The customer accepted the time. Visit confirmed.'))
}

/** The customer picks another time. A confirmed visit stays booked until the owner agrees. */
export function chooseTime(input: State, id: string, slots: Slot[], now: number): Result {
  const state = expire(input, now)
  const job = find(state, id)
  if (!job || !['requested', 'late', 'offered', 'followup', 'confirmed'].includes(job.status)) return fail('not-allowed')
  if (job.status === 'confirmed' && job.slots[0].date <= dateOf(now)) return fail('same-day')
  const choice = options(state, { minutes: jobMinutes(state, job), now, exceptJob: id }).find((o) => o.slots[0].id === slots[0]?.id)
  if (!choice?.free) return fail('taken')
  const what = say('El cliente escogió otra hora.', 'The customer chose another time.')
  const until = replyDeadline(state, now)
  if (job.status === 'confirmed') return save(state, { ...job, proposal: { by: 'customer', slots: choice.slots, until } }, now, 'customer', what)
  return save(state, { ...job, status: 'requested', slots: choice.slots, proposal: null, replyBy: until, priority: false }, now, 'customer', what)
}

export function cancel(input: State, id: string, who: 'customer' | 'owner', now: number): Result {
  const state = expire(input, now)
  const job = find(state, id)
  if (!job) return fail('not-allowed')
  if (job.status === 'confirmed') {
    if (who === 'customer' && job.slots[0].date <= dateOf(now)) return fail('same-day')
    return save(state, { ...job, status: 'canceled', proposal: null }, now, who, who === 'owner' ? say('Cancelaste la visita.', 'You canceled the visit.') : say('El cliente canceló la visita.', 'The customer canceled the visit.'))
  }
  if (job.status === 'blocked') return save(state, { ...job, status: 'canceled' }, now, who, say('Quitaste el bloqueo.', 'You removed the block.'))
  if (!OPEN.includes(job.status)) return fail('not-allowed')
  return save(state, { ...job, status: 'withdrawn', proposal: null, replyBy: null }, now, who, say('Se retiró la solicitud.', 'The request was withdrawn.'))
}

export const jobMinutes = (state: State, job: Pick<Job, 'service' | 'units'>) => {
  const service = state.settings.services.find((s) => s.id === job.service)
  return service ? visitMinutes(service, job.units) : 60
}

/** Quick block needs a window. Quick visit also needs a name or a phone. */
export function quickAdd(input: State, form: { key?: string; kind: 'block' | 'visit'; slots: Slot[]; name?: string; phone?: string; note?: string }, now: number): Result {
  const state = expire(input, now)
  if (!isFree(state, form.slots)) return fail('taken')
  const name = form.name?.trim() ?? ''
  const typed = form.phone?.trim() ?? ''
  const phone = typed ? normalizePhone(typed) : ''
  if (phone === null) return fail('phone')
  if (form.kind === 'visit' && !name && !phone) return fail('missing')
  const block = form.kind === 'block'
  const job = blankJob(now, { key: form.key ?? '', source: block ? 'block' : 'quick', status: block ? 'blocked' : 'confirmed', slots: form.slots, name, phone, note: form.note ?? '' })
  return save(state, job, now, 'owner', block ? say('Bloqueaste este horario.', 'You blocked this time.') : say('Añadiste una visita rápida.', 'You added a quick visit.'))
}

/** Turns a call into a confirmed visit. */
export function schedule(input: State, id: string, slots: Slot[], now: number): Result {
  const state = expire(input, now)
  const job = find(state, id)
  if (!job || !['call', 'followup', 'late', 'offered'].includes(job.status)) return fail('not-allowed')
  if (!isFree(state, slots, id)) return fail('taken')
  return save(state, { ...job, status: 'confirmed', slots, proposal: null, replyBy: null, priority: false }, now, 'owner', say('Agendaste la visita.', 'You scheduled the visit.'))
}

/** Storm or power cut: releases the time and lets the customer choose first. */
export function moveForOutage(input: State, ids: string[], now: number): State {
  let state = expire(input, now)
  for (const id of ids) {
    const job = find(state, id)
    if (job?.status !== 'confirmed') continue
    const r = save(state, { ...job, status: 'followup', slots: [], proposal: null, priority: true }, now, 'owner', say('Moviste la visita por el tiempo o la luz.', 'You moved the visit because of weather or power.'))
    if (r.ok) state = r.state
  }
  return state
}

export function finish(input: State, id: string, outcome: 'completed' | 'noshow', now: number): Result {
  const state = expire(input, now)
  const job = find(state, id)
  if (job?.status !== 'confirmed') return fail('not-allowed')
  return save(state, { ...job, status: outcome, proposal: null }, now, 'owner', outcome === 'completed' ? say('Completaste la visita.', 'You completed the visit.') : say('El cliente no estaba.', 'The customer was not available.'))
}

export function setQuote(input: State, id: string, quote: QuoteResult, now: number): Result {
  const job = find(input, id)
  if (job?.status !== 'completed') return fail('not-allowed')
  const words = { sent: say('Cotización enviada.', 'Quote sent.'), won: say('Cotización aprobada.', 'Quote approved.'), lost: say('Trabajo perdido.', 'Job lost.'), silent: say('Sin respuesta.', 'No answer.') }
  return save(input, { ...job, quote, quoteAt: quote === 'sent' ? now : job.quoteAt }, now, 'owner', words[quote])
}

export const needsFollowUp = (job: Job, now: number) => !!(job.name || job.phone) && job.quote === 'sent' && job.quoteAt !== null && now - job.quoteAt >= 2 * 86400_000

/** Contact details, notes and the pin. Status changes go through the actions above. */
export function edit(state: State, id: string, fields: Partial<Pick<Job, keyof Details | 'pin' | 'note' | 'service' | 'units'>>, who: 'owner' | 'customer', now: number): Result {
  const job = find(state, id)
  if (!job) return fail('not-allowed')
  const next = { ...fields }
  if (next.phone) {
    const phone = normalizePhone(next.phone)
    if (!phone) return fail('phone')
    next.phone = phone
  }
  if (next.pin) {
    const pin = normalizePin(next.pin)
    if (!pin) return fail('missing')
    next.pin = pin
  }
  return save(state, { ...job, ...next }, now, who, say('Se actualizaron los detalles.', 'Details were updated.'))
}

export const MAX_PHOTOS = 4

/** Adds or removes one photo. The server keeps the picture itself. Here a photo is only its number. */
export function changePhotos(state: State, id: string, photo: string, add: boolean, now: number): Result {
  const job = find(state, id)
  if (!job) return fail('not-allowed')
  if (job.photos.includes(photo) === add) return { ok: true, state, job }
  if (add && job.photos.length >= MAX_PHOTOS) return fail('photo')
  const photos = add ? [...job.photos, photo] : job.photos.filter((p) => p !== photo)
  return save(state, { ...job, photos }, now, 'customer', add ? say('El cliente añadió una foto.', 'The customer added a photo.') : say('El cliente quitó una foto.', 'The customer removed a photo.'))
}

export const markSent = (state: State, id: string, message: string): State => ({
  ...state,
  jobs: state.jobs.map((j) => (j.id === id && !j.sent.includes(message) ? { ...j, sent: [...j.sent, message] } : j)),
})

/** Replaces one week for customers. Windows with a visit stay, whatever the draft says. */
export function publishWeek(input: State, week: string, now: number): State {
  const state = expire(input, now)
  const draft = state.drafts[week]
  if (!draft) return state
  const end = addDays(week, 7)
  const inWeek = (s: Slot) => s.date >= week && s.date < end
  const held = state.jobs.flatMap(heldBy)
  const kept = state.published.filter((s) => inWeek(s) && (at(s.date, s.end) <= now || held.some((h) => h.id === s.id)))
  const added = draft.filter((s) => !kept.some((k) => k.id === s.id || (k.date === s.date && k.start < s.end && s.start < k.end)))
  const { [week]: _, ...drafts } = state.drafts
  return { ...state, drafts, published: [...state.published.filter((s) => !inWeek(s)), ...kept, ...added] }
}

/** Gives other days of a draft the hours of one day. Times that hold a visit stay as they are. */
export function repeatDay(state: State, draft: Slot[], hours: Slot[], date: string): Slot[] {
  const kept = draft.filter((s) => s.date === date && state.jobs.some((j) => heldBy(j).some((h) => h.date === date && h.start < s.end && s.start < h.end)))
  return [...kept, ...hours.filter((s) => !kept.some((k) => k.start < s.end && s.start < k.end)).map((s) => ({ ...s, id: newCode(8), date }))]
}

/** Copies windows only. Customers, blocks and closed days stay behind. */
export function copyWeek(state: State, from: string, to: string): State {
  const shift = (Date.parse(to) - Date.parse(from)) / 86400_000
  const end = addDays(from, 7)
  const copied = state.published
    .filter((s) => s.date >= from && s.date < end)
    .map((s) => ({ ...s, id: newCode(8), date: addDays(s.date, shift) }))
    .filter((s) => !state.closed.includes(s.date))
  return { ...state, drafts: { ...state.drafts, [to]: copied } }
}
