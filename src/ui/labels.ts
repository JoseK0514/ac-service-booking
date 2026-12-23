import type { Tone } from './controls'
import { needsFollowUp } from '../domain/bookings'
import type { InvoiceState } from '../domain/invoices'
import { isErased } from '../domain/privacy'
import type { Floor, Job, PayMethod, QuoteResult, Text, UnitType } from '../domain/types'

const t = (es: string, en: string): Text => ({ es, en })

export const unitTypes: Record<UnitType, Text> = { split: t('Mini split', 'Mini split'), central: t('Central', 'Central'), window: t('Consola o ventana', 'Window or console'), unknown: t('No sé', 'I don’t know') }
export const floors: Record<Floor, Text> = { first: t('Primer piso', 'First floor'), second: t('Segundo piso o techo', 'Second floor or roof'), apartment: t('Apartamento', 'Apartment') }
export const quotes: Record<QuoteResult, Text> = { sent: t('Enviada', 'Sent'), won: t('Aprobada', 'Approved'), lost: t('Perdida', 'Lost'), silent: t('Sin respuesta', 'No answer') }
export const payMethods: Record<PayMethod, Text> = { cash: t('Efectivo', 'Cash'), ath: t('ATH Móvil', 'ATH Móvil'), check: t('Cheque', 'Check'), card: t('Tarjeta', 'Card'), transfer: t('Transferencia', 'Transfer'), other: t('Otro', 'Other') }
export const invoiceStates: Record<InvoiceState, Text> = { draft: t('Borrador', 'Draft'), due: t('Por cobrar', 'Unpaid'), partial: t('Pagó una parte', 'Partly paid'), overdue: t('Vencida', 'Overdue'), paid: t('Pagada', 'Paid'), void: t('Anulada', 'Voided') }
export const dueChoices: { days: number; text: Text }[] = [{ days: 0, text: t('Al recibirla', 'On receipt') }, { days: 7, text: t('7 días', '7 days') }, { days: 15, text: t('15 días', '15 days') }, { days: 30, text: t('30 días', '30 days') }]
export const unitCount = (n: number) => (n >= 4 ? '4+' : String(n))

/** What the owner has to do next, in a few words. */
export function nextStep(job: Job, now: number): { text: Text; tone: Tone } {
  if (job.status === 'confirmed' && job.proposal?.by === 'customer') return { text: t('Quiere cambiar la hora', 'Wants a new time'), tone: 'act' }
  if (job.status === 'confirmed' && job.proposal) return { text: t('Esperas respuesta', 'Waiting for reply'), tone: 'plain' }
  if (job.status === 'confirmed' && !job.address && !isErased(job)) return { text: t('Falta dirección', 'Needs address'), tone: 'act' }
  if (needsFollowUp(job, now)) return { text: t('Dale seguimiento', 'Follow up'), tone: 'act' }
  // A job without a time was written only to bill it, so there was no quote.
  if (job.status === 'completed' && !job.quote && job.slots.length && !isErased(job)) return { text: t('Marca la cotización', 'Set quote result'), tone: 'act' }
  const map: Record<Job['status'], { text: Text; tone: Tone }> = {
    requested: { text: t('Por contestar', 'Needs reply'), tone: 'act' },
    late: { text: t('Tarde', 'Late'), tone: 'bad' },
    offered: { text: t('Esperas respuesta', 'Waiting for reply'), tone: 'plain' },
    confirmed: { text: t('Confirmada', 'Confirmed'), tone: 'plain' },
    followup: { text: t('Necesita hora nueva', 'Needs a new time'), tone: 'act' },
    call: { text: t('Llamar', 'Call'), tone: 'act' },
    completed: { text: t('Completada', 'Completed'), tone: 'plain' },
    noshow: { text: t('Cliente no estaba', 'Not available'), tone: 'plain' },
    declined: { text: t('Rechazada', 'Declined'), tone: 'plain' },
    withdrawn: { text: t('Retirada', 'Withdrawn'), tone: 'plain' },
    canceled: { text: t('Cancelada', 'Canceled'), tone: 'plain' },
    blocked: { text: t('Bloqueado', 'Blocked'), tone: 'plain' },
  }
  return map[job.status]
}
