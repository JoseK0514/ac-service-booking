import { priceLine, hasPrice } from './domain/pricing'
import { clock, longDate, moment, range } from './domain/time'
import type { Job, Slot } from './domain/types'
import { visitLink } from './router'

/** WhatsApp drafts in the customer's language. The owner reviews and sends each one himself. */
export type MessageKind = 'confirm' | 'offer' | 'way' | 'link' | 'moved' | 'followup' | 'call' | 'canceled'

const when = (slot: Slot, job: Job) => `${longDate(slot.date, job.lang)}, ${range(slot.start, slot.end)}`

export function message(kind: MessageKind, job: Job, now: number, arrival?: number): string {
  const es = job.lang === 'es'
  const hello = es ? `Saludos${job.name ? `, ${job.name.split(' ')[0]}` : ''}. Le escribe JR Climate Solutions.` : `Hello${job.name ? ` ${job.name.split(' ')[0]}` : ''}, this is JR Climate Solutions.`
  const link = visitLink(job.code)
  const parts: Record<MessageKind, () => string[]> = {
    confirm: () => [
      es ? `Su visita está confirmada para ${when(job.slots[0], job)}.` : `Your visit is confirmed for ${when(job.slots[0], job)}.`,
      ...(job.price && hasPrice(job.price) ? [`${es ? 'Precio' : 'Price'}: ${priceLine(job.price, job.lang)}.`] : []),
      es ? `Puede ver o cambiar la visita aquí: ${link}` : `See or change your visit here: ${link}`,
    ],
    offer: () => [
      es ? `Le podemos ofrecer ${when(job.proposal!.slots[0], job)}.` : `We can offer you ${when(job.proposal!.slots[0], job)}.`,
      es ? `Se la guardamos hasta ${moment(job.proposal!.until, now, 'es')}. Conteste aquí: ${link}` : `We are holding it until ${moment(job.proposal!.until, now, 'en')}. Reply here: ${link}`,
    ],
    way: () => [es ? `Vamos de camino. Llegamos cerca de las ${clock(arrival!)}.` : `We are on our way. We should arrive around ${clock(arrival!)}.`],
    link: () => [es ? `Este es el enlace de su visita: ${link}` : `Here is the link to your visit: ${link}`],
    moved: () => [
      es ? 'Por el tiempo o la falta de luz tenemos que mover su visita de hoy, sin costo por el cambio.' : 'Because of the weather or a power cut, we need to move today’s visit. There is no charge for the change.',
      es ? `Escoja una hora nueva aquí: ${link}` : `Choose a new time here: ${link}`,
    ],
    canceled: () => [
      job.slots[0] ? (es ? `No podemos hacer su visita del ${when(job.slots[0], job)}.` : `We can’t make your visit on ${when(job.slots[0], job)}.`) : es ? 'No podemos hacer su visita.' : 'We can’t make your visit.',
      es ? '¿Quiere que busquemos otra hora?' : 'Would you like us to look for another time?',
    ],
    followup: () => [es ? '¿Tiene alguna pregunta sobre la cotización que le enviamos?' : 'Do you have any questions about the quote we sent?'],
    call: () => [es ? '¿Cuándo le conviene que lo llamemos?' : 'When is a good time to call you?'],
  }
  return [hello, ...parts[kind]()].join(' ')
}
