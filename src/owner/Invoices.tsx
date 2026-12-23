import { useState } from 'react'
import { whatsapp } from '../domain/contact'
import { debts, daysBetween, NO_BILL, owed, toBill, type Debt } from '../domain/invoices'
import { dollars } from '../domain/pricing'
import { dateOf } from '../domain/time'
import type { Invoice, Job } from '../domain/types'
import { useLang } from '../lang'
import { reminderMessage } from '../messages'
import { useOwnerStore } from '../store'
import { Button, Choices, LinkButton, Status } from '../ui/controls'
import { BillingSheet } from './BillingSheet'
import { InvoiceSheet } from './InvoiceSheet'
import { useInvoiceText } from './InvoiceText'
import { JobMark, useJobText } from './JobRow'

type Open = { invoice?: string; job?: Job }

export function Invoices() {
  const { tx } = useLang()
  const { state, now, save } = useOwnerStore()
  const [open, setOpen] = useState<Open | null>(null)
  const [billing, setBilling] = useState(false)
  const [show, setShow] = useState<'open' | 'paid' | 'all'>('open')
  const text = useInvoiceText()
  const jobText = useJobText()
  const today = dateOf(now)
  const due = owed(state, today)
  const late = debts(state, today)
  const pending = toBill(state)
  const { howToPay } = state.settings.billing
  const list = state.invoices
    .filter((i) => { const s = text(i).state; return show === 'all' || (show === 'paid' ? s === 'paid' : s !== 'paid' && s !== 'void') })
    .sort((a, b) => (b.number ?? Infinity) - (a.number ?? Infinity) || b.createdAt - a.createdAt)
  return (
    <>
      <div className="space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <h1 tabIndex={-1}>{tx('Facturas', 'Invoices')}</h1>
            {due.total > 0
              ? <p className="mt-1.5"><span className="text-soft">{tx('Te deben', 'You are owed')}</span> <span className="text-h2 tabular-nums">{dollars(due.total)}</span>{due.overdue > 0 && <span className="font-medium text-bad">{due.overdue === due.total ? tx(', todo vencido', ', all overdue') : tx(`, ${dollars(due.overdue)} vencidos`, `, ${dollars(due.overdue)} overdue`)}</span>}</p>
              : <p className="mt-1.5 text-soft">{state.invoices.some((i) => i.number) ? tx('Nadie te debe.', 'No one owes you.') : tx('Haz la factura de un trabajo y envíala por WhatsApp.', 'Make the invoice for a job and send it by WhatsApp.')}</p>}
          </div>
          <Button icon="plus" onClick={() => setOpen({})}>{tx('Nueva factura', 'New invoice')}</Button>
        </div>
        {!howToPay && <p className="-mt-4 flex flex-wrap items-center gap-x-3">{tx('Escribe cómo te pagan para que salga en cada factura.', 'Write how customers pay you so it goes on every invoice.')} <Button look="quiet" onClick={() => setBilling(true)}>{tx('Escribirlo', 'Write it')}</Button></p>}

        {late.length > 0 && (
          <section>
            <h2>{tx('Vencidas', 'Overdue')}</h2>
            <p className="mb-3 text-soft">{tx('Preparamos un recordatorio para cada cliente. Tú lo lees y lo envías.', 'We prepare one reminder per customer. You read it and send it.')}</p>
            <ul className="card divide-y divide-line px-4 sm:px-5">{late.map((d) => <Late key={d.phone || d.job} debt={d} today={today} onOpen={(i) => setOpen({ invoice: i.id })} />)}</ul>
          </section>
        )}

        {pending.length > 0 && (
          <section>
            <h2 className="mb-3">{tx('Por facturar', 'To bill')}</h2>
            <ul className="card divide-y divide-line px-4 sm:px-5">
              {pending.map((job) => (
                <li key={job.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                  <div className="flex min-w-0 grow basis-60 items-center gap-4"><JobMark job={job} /><p className="min-w-0"><span className="block text-title">{jobText(job).title}</span><span className="block text-soft">{[jobText(job).service, jobText(job).town].filter(Boolean).join(', ')}</span></p></div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <Button look="secondary" onClick={() => setOpen({ job })}>{tx('Crear factura', 'Create invoice')}<span className="sr-only"> {jobText(job).title}</span></Button>
                    <Button look="quiet" onClick={() => save({ action: 'sent', id: job.id, message: NO_BILL }, tx('Quitado de la lista. Lo encuentras en Trabajos.', 'Removed from the list. You can find it in Jobs.'))}>{tx('No hace falta', 'Not needed')}<span className="sr-only"> {jobText(job).title}</span></Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {state.invoices.length > 0 && (
          <section>
            <h2 className="mb-3">{tx('Todas', 'All invoices')}</h2>
            <Choices hideLegend legend={tx('Mostrar', 'Show')} className="flex flex-wrap" items={[{ value: 'open' as const, label: tx('Sin pagar', 'Unpaid') }, { value: 'paid' as const, label: tx('Pagadas', 'Paid') }, { value: 'all' as const, label: tx('Todas', 'All') }]} value={show} onChange={setShow} />
            {list.length > 0 ? <ul className="card mt-4 divide-y divide-line overflow-clip">{list.map((i) => <InvoiceRow key={i.id} invoice={i} onOpen={() => setOpen({ invoice: i.id })} />)}</ul> : <p className="mt-4 text-soft">{tx('No hay facturas aquí.', 'No invoices here.')}</p>}
          </section>
        )}
      </div>
      {open && <InvoiceSheet {...open} onClose={() => setOpen(null)} />}
      {billing && <BillingSheet onClose={() => setBilling(false)} />}
    </>
  )
}

export function InvoiceRow({ invoice, onOpen, hideWho }: { invoice: Invoice; onOpen: () => void; hideWho?: boolean }) {
  const t = useInvoiceText()(invoice)
  return (
    <li>
      <button className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 px-4 py-3 text-left transition-colors duration-160 hover:bg-canvas active:bg-tint sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7.5rem] sm:px-5" onClick={onOpen}>
        <span className="min-w-0 text-title">{hideWho ? t.title : t.who}</span>
        <span className="text-right text-title tabular-nums sm:order-3">{t.amount}</span>
        <span className="col-span-2 flex flex-wrap gap-x-3 sm:order-2 sm:col-span-1">{!hideWho && <span className="text-label text-soft">{t.title}</span>}<Status tone={t.tone}>{t.due || t.status}</Status></span>
      </button>
    </li>
  )
}

function Late({ debt: d, today, onOpen }: { debt: Debt; today: string; onOpen: (invoice: Invoice) => void }) {
  const { tx } = useLang()
  const { state, save } = useOwnerStore()
  const [opened, setOpened] = useState(false)
  const text = useInvoiceText()
  const ago = (day: string) => { const n = daysBetween(day, today); return n === 0 ? tx('hoy', 'today') : n === 1 ? tx('ayer', 'yesterday') : tx(`hace ${n} días`, `${n} days ago`) }
  const words = reminderMessage(d, (job) => state.jobs.find((j) => j.id === job)?.code ?? '', state.settings.billing, today)
  const reminded = d.reminded ? dateOf(d.reminded) : null
  const tone = { gentle: tx('Suave, porque casi siempre paga a tiempo', 'Gentle, because they usually pay on time'), neutral: tx('Neutral', 'Neutral'), firm: tx('Firme, porque casi siempre paga tarde', 'Firm, because they usually pay late') }[d.tone]
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <p className="text-title">{d.name || d.phone}</p>
        <p className="text-title tabular-nums">{dollars(d.total)}</p>
      </div>
      <div className="flex flex-wrap gap-x-5">{d.invoices.map((i) => <Button key={i.id} look="quiet" onClick={() => onOpen(i)}>{text(i).title}<span className="font-normal text-bad">{text(i).status.replace(/^./, (c) => c.toLowerCase())}</span></Button>)}</div>
      {d.paidOn
        ? <p className="mt-1">{tx(`Pagó algo ${ago(d.paidOn)}. Confirma con el cliente antes de recordarle.`, `They paid something ${ago(d.paidOn)}. Check with them before reminding.`)}</p>
        : !d.phone
          ? <p className="mt-1 text-soft">{tx('No tiene teléfono guardado.', 'No phone saved.')}</p>
          : (
            <>
              <details className="mt-1">
                <summary className="min-h-11 max-w-fit font-medium">{tx('Leer el recordatorio', 'Read the reminder')}</summary>
                <p className="mb-1 text-label text-soft">{tone}</p>
                <p className="max-w-[60ch] break-words" lang={d.lang}>{words}</p>
              </details>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <LinkButton icon="whatsapp" look={reminded || opened ? 'secondary' : 'primary'} href={whatsapp(d.phone, words)} onClick={() => setOpened(true)}>{reminded ? tx('Recordarle otra vez', 'Remind again') : tx('Recordarle', 'Remind them')}</LinkButton>
                {opened && <Button onClick={async () => { if (await save({ action: 'reminded', invoices: d.invoices.map((i) => i.id) })) setOpened(false) }}>{tx('Ya lo envié', 'I sent it')}</Button>}
                {reminded && !opened && <span className="text-soft">{tx(`Le recordaste ${ago(reminded)}`, `You reminded them ${ago(reminded)}`)}</span>}
              </div>
            </>
          )}
    </li>
  )
}
