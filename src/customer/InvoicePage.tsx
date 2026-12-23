import { visitOf } from '../domain/customer'
import { balanceOf, invoiceState } from '../domain/invoices'
import { dollars } from '../domain/pricing'
import { dateOf, longDate } from '../domain/time'
import type { Invoice, Job } from '../domain/types'
import { useLang } from '../lang'
import { useStore } from '../store'
import { Button } from '../ui/controls'
import { InvoicePaper } from '../ui/InvoicePaper'
import { Icon } from '../ui/Icon'
import { TopBar } from '../ui/TopBar'
import { Contact } from './Shell'
import { Missing } from './VisitPage'

/** Opens only with the private link of its own visit. */
export function InvoicePage({ code, id }: { code: string; id: string | null }) {
  const { tx } = useLang()
  const { state } = useStore()
  const job = visitOf(state, code)
  // In the example preview both sides share the data, so the customer's rule is repeated here.
  const invoice = state.invoices.find((i) => i.id === id && i.job === job?.id && i.status !== 'draft')
  if (!job || !invoice) return <Missing />
  return (
    <>
      <TopBar back={`visita-${code}`} />
      <main className="enter mx-auto max-w-[46rem] space-y-5 px-4 pt-6 pb-16 sm:pt-10 print:p-0">
        <InvoicePaper invoice={invoice} settings={state.settings} />
        <Button look="secondary" icon="print" className="print:hidden" onClick={() => print()}>{tx('Guardar o imprimir', 'Save or print')}</Button>
        <section className="pt-3 print:hidden"><h2 className="mb-3">{tx('¿Tiene una pregunta?', 'Any questions?')}</h2><Contact /></section>
      </main>
    </>
  )
}

/** The invoices of a visit, on its page. */
export function VisitInvoices({ job }: { job: Job }) {
  const { tx, lang } = useLang()
  const { state, now } = useStore()
  const list = state.invoices.filter((i) => i.job === job.id && i.status === 'issued')
  if (!list.length) return null
  const today = dateOf(now)
  const words = (i: Invoice) => {
    const s = invoiceState(i, today)
    if (s === 'paid') return tx('Pagada. Gracias.', 'Paid. Thank you.')
    if (!i.days) return tx('Se paga al recibirla', 'Due on receipt')
    return s === 'overdue' ? tx(`Venció el ${longDate(i.due!, 'es')}`, `Was due ${longDate(i.due!, 'en')}`) : tx(`Vence el ${longDate(i.due!, 'es')}`, `Due ${longDate(i.due!, 'en')}`)
  }
  return (
    <section lang={lang}>
      <h2 className="mb-3">{list.length === 1 ? tx('Su factura', 'Your invoice') : tx('Sus facturas', 'Your invoices')}</h2>
      <ul className="card divide-y divide-line overflow-clip">
        {list.map((i) => (
          <li key={i.id}>
            <a href={`#factura-${job.code}-${i.id}`} className="flex min-h-16 items-center gap-4 px-5 py-3 transition-colors duration-160 hover:bg-canvas active:bg-tint sm:px-6">
              <Icon name="bill" className="size-6 text-blue" />
              <span className="flex min-w-0 grow flex-wrap items-baseline justify-between gap-x-4">
                <span><span className="block text-title">{tx('Factura', 'Invoice')} {i.number}</span><span className="block text-soft">{words(i)}</span></span>
                {balanceOf(i) > 0 && <span className="text-title tabular-nums">{dollars(balanceOf(i))}</span>}
              </span>
              <Icon name="next" className="size-4 text-soft" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
