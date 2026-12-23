import { balanceOf, daysBetween, invoiceState, invoiceTotal } from '../domain/invoices'
import { dollars } from '../domain/pricing'
import { dateOf, shortDate } from '../domain/time'
import type { Invoice } from '../domain/types'
import { useLang } from '../lang'
import { useOwnerStore } from '../store'
import type { Tone } from '../ui/controls'
import { invoiceStates } from '../ui/labels'

/** An invoice in the owner's words: its name, how it stands and the amount that matters now. */
export function useInvoiceText() {
  const { tx, lang, pick } = useLang()
  const { state, now } = useOwnerStore()
  const today = dateOf(now)
  return (i: Invoice) => {
    const s = invoiceState(i, today)
    const job = state.jobs.find((j) => j.id === i.job)
    const late = s === 'overdue' ? daysBetween(i.due!, today) : 0
    const tone: Tone = s === 'overdue' ? 'bad' : s === 'draft' ? 'act' : 'plain'
    return {
      state: s,
      tone,
      title: i.number ? `${tx('Factura', 'Invoice')} ${i.number}` : tx('Factura sin emitir', 'Invoice not sent out'),
      who: i.to.name || job?.name || job?.phone || tx('Cliente borrado', 'Erased customer'),
      status: late ? (late === 1 ? tx('Venció ayer', 'Due yesterday') : tx(`Venció hace ${late} días`, `${late} days late`)) : pick(invoiceStates[s]),
      due: (s === 'due' || s === 'partial') && i.due ? (i.due === today ? tx('Vence hoy', 'Due today') : tx(`Vence ${shortDate(i.due, 'es')}`, `Due ${shortDate(i.due, lang)}`)) : '',
      amount: i.status === 'draft' ? '' : dollars(s === 'paid' || s === 'void' ? invoiceTotal(i) : balanceOf(i)),
    }
  }
}
