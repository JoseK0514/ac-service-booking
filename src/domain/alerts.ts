import { expire } from './bookings.ts'
import { clock, dateOf, longDate, minutesOf, range } from './time.ts'
import type { Job, Lang, State } from './types.ts'

// Which customer changes the owner hears about by email, and what each email says.

export type AlertKind = 'new' | 'call' | 'time' | 'accepted' | 'declined' | 'canceled'

/** These wait for an answer, so a second email follows when the owner has not looked. */
export const needsAnswer = (kind: AlertKind) => kind === 'new' || kind === 'call' || kind === 'time'
export const SECOND_AFTER = 30 * 60_000
const REMIND_BEFORE = 60 * 60_000

/** When the customer's answer is due, or null when nobody waits for one. */
const deadline = (job: Job) => (job.proposal?.by === 'customer' ? job.proposal.until : job.status === 'requested' ? job.replyBy : null)
export const isWaiting = (job: Job) => deadline(job) !== null
export const remindAt = (job: Job) => { const until = deadline(job); return until && until - REMIND_BEFORE }

/** Compares a job before and after a customer's action. A repeated request changes nothing, so it returns null. */
export function alertFor(state: State, after: Job, now: number): AlertKind | null {
  const before = expire(state, now).jobs.find((j) => j.id === after.id)
  if (!before) return after.status === 'requested' ? 'new' : after.status === 'call' ? 'call' : null
  if (after.status !== before.status && (after.status === 'canceled' || after.status === 'withdrawn')) return 'canceled'
  if (after.proposal?.by === 'customer') return after.proposal.slots[0].id !== before.proposal?.slots[0].id ? 'time' : null
  if (after.status === 'requested') return before.status !== 'requested' || after.slots[0].id !== before.slots[0].id ? 'time' : null
  if (before.proposal?.by === 'owner' && !after.proposal) return after.slots[0]?.id === before.proposal.slots[0].id ? 'accepted' : 'declined'
  return null
}

const titles: Record<AlertKind, Record<Lang, string>> = {
  new: { es: 'Solicitud nueva', en: 'New request' },
  call: { es: 'Piden que los llames', en: 'Call requested' },
  time: { es: 'Piden otra hora', en: 'New time requested' },
  accepted: { es: 'Aceptaron tu hora', en: 'Your time was accepted' },
  declined: { es: 'No les sirve tu hora', en: 'Your time doesn’t work for them' },
  canceled: { es: 'Cancelaron', en: 'Canceled' },
}

/** Says what and when. Names, phones and addresses stay behind the owner's sign-in. */
export function alertText(state: State, job: Job, kind: AlertKind, site: string) {
  const service = state.settings.services.find((s) => s.id === job.service)
  const town = state.settings.towns.find((t) => t.id === job.town)?.name
  const slot = (job.proposal?.slots ?? job.slots)[0]
  const until = deadline(job)
  const write = (lang: Lang) => {
    const what = service?.name[lang] ?? (lang === 'es' ? 'visita' : 'visit')
    const title = `${titles[kind][lang]}: ${what}${town ? `${lang === 'es' ? ' en' : ' in'} ${town}` : ''}`
    const lines = [title]
    if (slot) lines.push(`${longDate(slot.date, lang)}, ${range(slot.start, slot.end)}`)
    if (until) lines.push(`${lang === 'es' ? 'Contesta antes de' : 'Reply before'}: ${longDate(dateOf(until), lang)}, ${clock(minutesOf(until))}`)
    return { title, text: lines.join('\n') }
  }
  const [es, en] = [write('es'), write('en')]
  return { subject: es.title, body: `${es.text}\n\n${en.text}\n\nAbre tu agenda / Open your schedule:\n${site}/#hoy` }
}
