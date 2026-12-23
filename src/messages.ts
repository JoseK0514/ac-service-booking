import { balanceOf, invoiceTotal, type Debt } from './domain/invoices'
import { dollars, hasPrice, priceLine } from './domain/pricing'
import { addDays, clock, longDate, moment, range } from './domain/time'
import type { Billing, Invoice, Job, Slot } from './domain/types'
import { invoiceLink, visitLink } from './router'

/** WhatsApp drafts in the customer's language. The owner reviews and sends each one himself. */
export type MessageKind = 'confirm' | 'offer' | 'way' | 'link' | 'moved' | 'followup' | 'call' | 'canceled'

const when = (slot: Slot, job: Job) => `${longDate(slot.date, job.lang)}, ${range(slot.start, slot.end)}`

const hello = ({ name, lang }: Pick<Job, 'name' | 'lang'>) => {
  const first = name.split(' ')[0]
  return lang === 'es' ? `Saludos${first && `, ${first}`}. Le escribe JR Climate Solutions.` : `Hello${first && ` ${first}`}, this is JR Climate Solutions.`
}

export function message(kind: MessageKind, job: Job, now: number, arrival?: number): string {
  const es = job.lang === 'es'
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
  return [hello(job), ...parts[kind]()].join(' ')
}

const howToPay = (billing: Billing, es: boolean) => (billing.howToPay ? [`${es ? 'Cómo pagar' : 'How to pay'}: ${billing.howToPay.trim().replace(/\s*\n+\s*/g, '; ').replace(/\.?$/, '.')}`] : [])

/** Sends the invoice, or the receipt once it is paid. */
export function invoiceMessage(job: Job, i: Invoice, billing: Billing): string {
  const es = i.lang === 'es'
  const link = invoiceLink(job.code, i.id)
  const left = balanceOf(i)
  const parts = left <= 0
    ? [es ? `Recibimos su pago de la factura ${i.number}. Gracias. Guarde su recibo aquí: ${link}` : `We received your payment for invoice ${i.number}. Thank you. Save your receipt here: ${link}`]
    : [
        es ? `Su factura ${i.number} es de ${dollars(invoiceTotal(i))}${left < invoiceTotal(i) ? ` y faltan ${dollars(left)}` : ''}. ${i.days ? `Vence el ${longDate(i.due!, 'es')}.` : 'Se paga al recibirla.'}` : `Your invoice ${i.number} is for ${dollars(invoiceTotal(i))}${left < invoiceTotal(i) ? `, with ${dollars(left)} left` : ''}. ${i.days ? `It is due ${longDate(i.due!, 'en')}.` : 'It is due on receipt.'}`,
        es ? `Véala aquí: ${link}` : `See it here: ${link}`,
        ...howToPay(billing, es),
      ]
  return [hello({ name: job.name, lang: i.lang }), ...parts].join(' ')
}

/** One reminder for all the late invoices of a customer. The owner reads it and sends it himself. */
export function reminderMessage(debt: Debt, code: (job: string) => string, billing: Billing, today: string): string {
  const es = debt.lang === 'es'
  const { invoices, tone, days } = debt
  const one = invoices.length === 1 ? invoices[0] : null
  const numbers = invoices.map((i) => i.number).join(', ').replace(/, (\d+)$/, es ? ' y $1' : ' and $1')
  const total = dollars(debt.total)
  const since = longDate(invoices[0].due!, debt.lang)
  const late = es ? `${days} ${days === 1 ? 'día' : 'días'}` : `${days} ${days === 1 ? 'day' : 'days'}`
  const fact = one
    ? es ? `La factura ${numbers} venció el ${since}, hace ${late}, y faltan ${total}.` : `Invoice ${numbers} was due ${since}, ${late} ago, and ${total} is left.`
    : es ? `Las facturas ${numbers} están vencidas y faltan ${total} en total. La primera venció el ${since}, hace ${late}.` : `Invoices ${numbers} are overdue, with ${total} left in all. The first was due ${since}, ${late} ago.`
  const links = invoices.map((i) => (one ? invoiceLink(code(i.job), i.id) : `${i.number}: ${invoiceLink(code(i.job), i.id)}`)).join(' ')
  const deadline = longDate(addDays(today, 7), debt.lang)
  const ask = {
    gentle: es ? 'Si ya pagó, avísenos para anotarlo. Gracias.' : 'If you already paid, let us know so we can record it. Thank you.',
    neutral: es ? '¿Qué día nos puede enviar el pago?' : 'What day can you send the payment?',
    firm: es ? `Necesitamos recibir el pago antes del ${deadline}.` : `We need to receive the payment before ${deadline}.`,
  }[tone]
  return [hello(debt), fact, ...howToPay(billing, es), es ? `Véala${one ? '' : 's'} aquí: ${links}` : `See ${one ? 'it' : 'them'} here: ${links}`, ask].join(' ')
}
