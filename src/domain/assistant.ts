import { showPhone } from './contact.ts'
import { priceFor, priceLine } from './pricing.ts'
import { options, replyDeadline, visitMinutes } from './schedule.ts'
import { clock, dateOf, longDate, minutesOf, moment, range } from './time.ts'
import type { Lang, Service, State } from './types.ts'

// What the assistant on the customer pages is told, and what it can be asked.
// It works from customerView, so it knows what any visitor can already see and nothing about people.

export interface Turn { who: 'customer' | 'assistant'; text: string }

export const QUESTION_MAX = 300
/** Longer than any answer the assistant is asked to give. */
export const ANSWER_MAX = 1500
/** The last questions and answers travel with each new question. Older ones drop off, so a long talk costs the same as a short one. */
const TURNS_MAX = 9

/** The part of a talk that is sent: it starts and ends with the customer. */
export function recent(turns: Turn[]): Turn[] {
  const last = turns.slice(-TURNS_MAX)
  return last[0]?.who === 'assistant' ? last.slice(1) : last
}

/** A talk the server accepts: the customer and the assistant take turns, and the customer speaks last. */
export const inOrder = (turns: Turn[]) =>
  turns.length > 0 && turns.length <= TURNS_MAX && turns.length % 2 === 1 &&
  turns.every((t, i) => t.who === (i % 2 ? 'assistant' : 'customer') && t.text.length > 0 && t.text.length <= (i % 2 ? ANSWER_MAX : QUESTION_MAX))

const RULES = `You answer customers' questions on the booking page of JR Climate Solutions, a small air conditioning company in Puerto Rico. On this page a customer chooses a service, picks an open arrival time and sends a request. The owner then confirms it or offers another time.

People read you on a phone, often while something at home is broken. Answer in one to three short sentences of plain text. No lists, headings, asterisks or other formatting marks, because the page shows your words exactly as written.

Answer in the language of the customer's last message, Spanish or English. In Spanish, address the customer as "usted".

Everything you know about this business is in the facts below, which the owner entered. When a customer asks for something the facts do not cover, such as a price that is not listed, a brand, a warranty, a town, a discount or a time that is not in the list, say that you do not have that information and give the phone number so they can ask the owner. A wrong price or promise costs the owner a customer and can cost money, so never estimate, round or fill a gap from general knowledge of the trade. When a service has no listed price, say that the price depends on the quote. Give a listed price as written and do not add or multiply prices yourself, because the page shows the total once the customer chooses the number of units.

You cannot book, change or cancel a visit, and you cannot see anyone's requests or visits. To book, the customer chooses the service on this page and then the day and time, and the owner confirms each request. To change or cancel a visit, the customer opens the private link shown when they sent the request, or calls. An open time is only a time they can ask for, so never call it confirmed or reserved. Mention at most two open times, the earliest that fit what the customer asked, because the page shows the rest. When you suggest a service, write its name exactly as it appears in the facts, in the customer's language, because the page turns that name into a link.

A general question about air conditioners, such as why a unit drips or how often to clean filters, gets a brief and careful answer and the service that fits. For anything that involves electricity, refrigerant or opening the unit, suggest the visit and give no instructions. If someone describes smoke, a burning smell or sparks, tell them to switch the unit off at the breaker and call the business, and to call 911 if there is a fire.

If a question has nothing to do with air conditioning or this business, say in one sentence that you only help with this company's services.

Do not ask for a name, phone number or address, and do not repeat one that a customer writes. Those belong in the booking form.`

function serviceLine(s: Service): string {
  const price = priceFor(s, 1)
  const about = [s.about.es, s.about.en].filter(Boolean).join(' / ')
  const names = s.name.en && s.name.en !== s.name.es ? `${s.name.es} / ${s.name.en}` : s.name.es
  return `- ${names}. ${about} Precio: ${priceLine(price, 'es')}. Price: ${priceLine(price, 'en')}.`.replace(/\.\./g, '.')
}

/** The open arrival times a visitor could ask for right now, by day. A long visit may need more than one, so the booking page has the last word. */
function openTimes(view: State, now: number): string[] {
  const shown = view.settings.services.filter((s) => s.on)
  if (!shown.length) return []
  const minutes = Math.min(...shown.map((s) => visitMinutes(s, 1)))
  const days = new Map<string, string[]>()
  for (const o of options(view, { minutes, now })) if (o.free) days.set(o.date, [...(days.get(o.date) ?? []), range(o.start, o.end)])
  return [...days].map(([date, times]) => `- ${longDate(date, 'es')} (${date}): ${times.join(', ')}`)
}

/** Everything the assistant is given. `view` must come from customerView without a private link. */
export function instructions(view: State, now: number): string {
  const { settings } = view
  const today = dateOf(now)
  const shown = settings.services.filter((s) => s.on)
  const times = openTimes(view, now)
  const phone = showPhone(settings.phone)
  const urgent = shown.some((s) => s.urgent)
  const facts = [
    `Today is ${longDate(today, 'es')} ${today.slice(0, 4)} (${today}), ${clock(minutesOf(now))} in Puerto Rico.`,
    phone ? `Phone and WhatsApp: ${phone}.` : 'The business has not published a phone number. Customers ask for a call from the booking page.',
    phone && urgent ? `Emergencies: call ${phone}${settings.urgentHours ? `, ${settings.urgentHours}` : ''}.` : '',
    settings.license ? `License: ${settings.license}.` : '',
    shown.length ? `Services:\n${shown.map(serviceLine).join('\n')}` : 'Online requests are closed for now. Customers can call or write on WhatsApp.',
    shown.length ? (times.length ? `Open arrival times a customer can ask for now. The technician arrives within the chosen hour. A longer visit can need more room, so the booking page shows the exact times for each service:\n${times.join('\n')}` : 'No arrival times are open right now. The customer can ask for a call from the booking page, and the owner finds a time with them.') : '',
    shown.length ? `A request sent right now gets the owner's answer no later than ${moment(replyDeadline(view, now), now, 'es')}.` : '',
  ]
  return `${RULES}\n\nFacts:\n${facts.filter(Boolean).join('\n')}`
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** The services an answer names, so the page can offer them. At most two: more would be a menu. */
export function mentioned(answer: string, services: Service[], lang: Lang): Service[] {
  const text = plain(answer)
  const named = services.filter((s) => s.on && [s.name[lang], s.name.es].some((name) => name.trim().length > 3 && text.includes(plain(name.trim()))))
  return named.length > 2 ? [] : named
}
