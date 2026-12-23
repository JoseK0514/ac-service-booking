import type { Tone } from './controls'
import { needsFollowUp } from '../domain/bookings'
import { isErased } from '../domain/privacy'
import type { Floor, Job, QuoteResult, Text, UnitType } from '../domain/types'

const t = (es: string, en: string): Text => ({ es, en })

export const unitTypes: Record<UnitType, Text> = { split: t('Mini split', 'Mini split'), central: t('Central', 'Central'), window: t('Consola o ventana', 'Window or console'), unknown: t('No sé', 'I don’t know') }
export const floors: Record<Floor, Text> = { first: t('Primer piso', 'First floor'), second: t('Segundo piso o techo', 'Second floor or roof'), apartment: t('Apartamento', 'Apartment') }
export const quotes: Record<QuoteResult, Text> = { sent: t('Enviada', 'Sent'), won: t('Aprobada', 'Approved'), lost: t('Perdida', 'Lost'), silent: t('Sin respuesta', 'No answer') }
export const unitCount = (n: number) => (n >= 4 ? '4+' : String(n))

/** What the owner has to do next, in a few words. */
export function nextStep(job: Job, now: number): { text: Text; tone: Tone } {
  if (job.status === 'confirmed' && job.proposal?.by === 'customer') return { text: t('Quiere cambiar la hora', 'Wants a new time'), tone: 'act' }
  if (job.status === 'confirmed' && job.proposal) return { text: t('Esperas respuesta', 'Waiting for reply'), tone: 'plain' }
  if (job.status === 'confirmed' && !job.address && !isErased(job)) return { text: t('Falta dirección', 'Needs address'), tone: 'act' }
  if (needsFollowUp(job, now)) return { text: t('Dale seguimiento', 'Follow up'), tone: 'act' }
  if (job.status === 'completed' && !job.quote && !isErased(job)) return { text: t('Marca la cotización', 'Set quote result'), tone: 'act' }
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
