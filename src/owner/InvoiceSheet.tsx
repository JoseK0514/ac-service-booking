import { useState } from 'react'
import { blankJob, newCode } from '../domain/bookings'
import { normalizePhone, whatsapp } from '../domain/contact'
import { balanceOf, invoiceTotal } from '../domain/invoices'
import { dollars, parseAmount } from '../domain/pricing'
import { dateOf, longDate, shortDate } from '../domain/time'
import type { Invoice, Job, PayMethod } from '../domain/types'
import { useLang } from '../lang'
import { invoiceMessage } from '../messages'
import { useOwnerStore } from '../store'
import { Button, Choices, Fact, Facts, Field, LinkButton, PhoneField, Sheet, Status } from '../ui/controls'
import { payMethods } from '../ui/labels'
import { InvoiceEditor, type NewCustomer } from './InvoiceEditor'
import { useInvoiceText } from './InvoiceText'
import { JobMark, useJobText } from './JobRow'

/** Opens one invoice, or starts a new one for a job. Without a job it asks who it is for. */
export function InvoiceSheet({ invoice, job: given, onClose }: { invoice?: string; job?: Job; onClose: () => void }) {
  const { state } = useOwnerStore()
  const [id] = useState(() => invoice ?? newCode())
  const [chosen, setChosen] = useState<{ job: Job; customer: NewCustomer | null } | null>(given ? { job: given, customer: null } : null)
  const found = state.invoices.find((i) => i.id === id)
  const job = state.jobs.find((j) => j.id === (found?.job ?? chosen?.job.id)) ?? chosen?.job
  if (found && found.status !== 'draft') return <Issued key={id} invoice={found} job={job} onClose={onClose} />
  if (!job) return <Who onPick={(j, customer) => setChosen({ job: j, customer })} onClose={onClose} />
  return <InvoiceEditor id={id} job={job} draft={found} customer={chosen?.customer ?? null} onClose={onClose} />
}

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function Who({ onPick, onClose }: { onPick: (job: Job, customer: NewCustomer | null) => void; onClose: () => void }) {
  const { tx } = useLang()
  const { state, now } = useOwnerStore()
  const text = useJobText()
  const [query, setQuery] = useState('')
  const [fresh, setFresh] = useState(false)
  const [c, setC] = useState<NewCustomer>({ name: '', phone: '', address: '' })
  const [tried, setTried] = useState(false)
  const badPhone = c.phone.trim() !== '' && !normalizePhone(c.phone)
  const digits = query.replace(/\D/g, '')
  const jobs = state.jobs
    .filter((j) => ['confirmed', 'completed'].includes(j.status) && (j.name || j.phone))
    .filter((j) => !query.trim() || plain(`${j.name} ${text(j).service} ${text(j).town}`).includes(plain(query.trim())) || (digits.length > 2 && j.phone.includes(digits)))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6)
  const add = () => {
    setTried(true)
    if (c.name.trim() && !badPhone) onPick(blankJob(now, { name: c.name.trim(), phone: normalizePhone(c.phone) ?? '', address: c.address.trim(), status: 'completed', source: 'quick' }), c)
  }
  if (fresh)
    return (
      <Sheet title={tx('Cliente nuevo', 'New customer')} onClose={onClose} footer={<><Button look="secondary" onClick={() => setFresh(false)}>{tx('Volver', 'Go back')}</Button><Button onClick={add}>{tx('Seguir', 'Continue')}</Button></>}>
        <div className="space-y-4">
          <Field label={tx('Nombre', 'Name')} maxLength={80} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} error={tried && !c.name.trim() ? tx('Escribe el nombre.', 'Enter the name.') : ''} />
          <PhoneField optional label={tx('Teléfono', 'Phone')} hint={tx('Para enviarle la factura por WhatsApp', 'To send the invoice by WhatsApp')} value={c.phone} onValue={(phone) => setC((x) => ({ ...x, phone }))} error={tried && badPhone ? tx('El teléfono debe tener 10 números.', 'The phone needs 10 digits.') : ''} />
          <Field optional label={tx('Dirección', 'Address')} maxLength={200} value={c.address} onChange={(e) => setC({ ...c, address: e.target.value })} />
        </div>
      </Sheet>
    )
  return (
    <Sheet title={tx('¿Para quién es la factura?', 'Who is the invoice for?')} onClose={onClose}>
      <div className="space-y-5">
        <Button look="secondary" icon="plus" onClick={() => setFresh(true)}>{tx('Cliente nuevo', 'New customer')}</Button>
        <Field type="search" label={tx('O busca un trabajo', 'Or find a job')} value={query} onChange={(e) => setQuery(e.target.value)} />
        {jobs.length > 0
          ? <ul className="-mx-5 divide-y divide-line border-y border-line">{jobs.map((j) => (
              <li key={j.id}><button className="flex w-full items-center gap-4 px-5 py-3 text-left transition-colors duration-160 hover:bg-canvas active:bg-tint" onClick={() => onPick(j, null)}>
                <JobMark job={j} /><span className="min-w-0"><span className="block text-title">{text(j).title}</span><span className="block text-soft">{[text(j).service, text(j).town].filter(Boolean).join(', ')}</span></span>
              </button></li>
            ))}</ul>
          : <p className="text-soft">{tx('Ningún trabajo confirmado o terminado coincide.', 'No confirmed or finished job matches.')}</p>}
      </div>
    </Sheet>
  )
}

function Issued({ invoice: i, job, onClose }: { invoice: Invoice; job?: Job; onClose: () => void }) {
  const { tx, lang, pick } = useLang()
  const { state, save } = useOwnerStore()
  const [mode, setMode] = useState<'view' | 'pay' | 'void'>('view')
  const [opened, setOpened] = useState('')
  const text = useInvoiceText()(i)
  const left = balanceOf(i)
  if (mode === 'pay') return <PaymentSheet invoice={i} onDone={() => setMode('view')} />
  if (mode === 'void')
    return (
      <Sheet title={tx(`¿Anular la factura ${i.number}?`, `Void invoice ${i.number}?`)} onClose={() => setMode('view')} footer={<><Button look="secondary" onClick={() => setMode('view')}>{tx('No, mantenerla', 'No, keep it')}</Button><Button look="danger" onClick={async () => { await save({ action: 'voidInvoice', invoice: i.id }); setMode('view') }}>{tx('Anular factura', 'Void invoice')}</Button></>}>
        <p className="text-title">{text.who}, {dollars(invoiceTotal(i))}</p>
        <p className="mt-2">{tx('El cliente la verá como anulada. El número queda usado y no se puede deshacer.', 'The customer will see it as voided. The number stays used and you cannot undo this.')}</p>
      </Sheet>
    )
  const phone = job?.phone
  /** One message while it is owed, another once it is paid. */
  const kind = `${left > 0 ? 'bill' : 'paid'}-${i.id}`
  const told = job?.sent.includes(kind)
  const send = phone && job && i.status === 'issued' && (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <LinkButton look={told || opened === kind ? 'secondary' : 'primary'} icon="whatsapp" href={whatsapp(phone, invoiceMessage(job, i, state.settings.billing))} onClick={() => setOpened(kind)}>{left > 0 ? tx('Enviar factura', 'Send invoice') : tx('Enviar recibo', 'Send receipt')}</LinkButton>
      {told ? <Status>{tx('Enviada', 'Sent')}</Status> : opened === kind && <Button onClick={() => save({ action: 'sent', id: job.id, message: kind })}>{tx('Ya lo envié', 'I sent it')}</Button>}
    </div>
  )
  return (
    <Sheet title={text.title} onClose={onClose}>
      <div className="space-y-6">
        <div>
          <p><Status tone={text.tone}>{text.status}</Status></p>
          <p className="text-h1 tabular-nums">{text.amount}</p>
          <p>{text.who}{text.due && <span className="text-soft">, {text.due.toLowerCase()}</span>}</p>
          {i.status === 'issued' && left > 0 && phone && !told && <p className="mt-2 font-medium">{tx('Está lista. Falta enviarla.', 'It is ready. Send it next.')}</p>}
        </div>
        {i.status === 'issued' && !phone && job && <p className="text-soft">{tx('Este trabajo no tiene teléfono. Imprime la factura o añade el teléfono al trabajo.', 'This job has no phone. Print the invoice or add the phone to the job.')}</p>}
        {(send || left > 0) && i.status === 'issued' && <div className="flex flex-wrap items-start gap-3">{send}{left > 0 && <Button look={told || !phone ? 'primary' : 'secondary'} onClick={() => setMode('pay')}>{tx('Anotar pago', 'Record payment')}</Button>}</div>}

        <Facts className="border-y border-line">
          <Fact label="Total"><span className="tabular-nums">{dollars(invoiceTotal(i))}</span></Fact>
          <Fact label={tx('Emitida', 'Issued')}>{longDate(i.issued!, lang)}</Fact>
          <Fact label={tx('Vence', 'Due')}>{i.days ? longDate(i.due!, lang) : tx('Al recibirla', 'On receipt')}</Fact>
          <Fact label={tx('Trabajo', 'Work')}>{i.lines.map((l, n) => <span key={n} className="block">{l.what}</span>)}</Fact>
          {i.payments.map((p) => (
            <Fact key={p.id} label={tx('Pago', 'Payment')} action={<Button look="remove" className="-my-2.5" onClick={() => save({ action: 'unpay', invoice: i.id, payment: p.id }, tx('Pago quitado.', 'Payment removed.'))}>{tx('Quitar', 'Remove')}<span className="sr-only"> {dollars(p.amount)}</span></Button>}>
              <span className="tabular-nums">{dollars(p.amount)}</span><span className="block text-soft">{shortDate(p.on, lang)}, {pick(payMethods[p.method])}</span>
            </Fact>
          ))}
        </Facts>
        <div className="flex flex-wrap gap-x-6">
          {job && <LinkButton look="quiet" href={`#factura-${job.code}-${i.id}`}>{tx('Ver e imprimir', 'See and print')}</LinkButton>}
          {i.status === 'issued' && !i.payments.length && <Button look="remove" onClick={() => setMode('void')}>{tx('Anular factura', 'Void invoice')}</Button>}
        </div>
      </div>
    </Sheet>
  )
}

function PaymentSheet({ invoice, onDone }: { invoice: Invoice; onDone: () => void }) {
  const { tx, pick } = useLang()
  const { now, save } = useOwnerStore()
  const today = dateOf(now)
  const left = balanceOf(invoice)
  /** Made once, so a second tap never records it twice. */
  const [id] = useState(() => newCode())
  const [amount, setAmount] = useState(String(left))
  const [on, setOn] = useState(today)
  const [method, setMethod] = useState<PayMethod | null>(null)
  const [tried, setTried] = useState(false)
  const value = parseAmount(amount)
  const wrong = !value ? tx('Escribe la cantidad, solo el número.', 'Enter the amount, only the number.') : value > left ? tx(`Falta por pagar ${dollars(left)}.`, `${dollars(left)} is left to pay.`) : ''
  const late = !on || on > today
  const submit = async () => {
    setTried(true)
    if (!value || wrong || late || !method) return
    if (await save({ action: 'pay', invoice: invoice.id, payment: { id, on, amount: value, method } }, value === left ? tx(`Factura ${invoice.number} pagada.`, `Invoice ${invoice.number} paid.`) : tx('Pago anotado.', 'Payment recorded.'))) onDone()
  }
  return (
    <Sheet title={tx('Anotar pago', 'Record payment')} onClose={onDone} footer={<><Button look="secondary" onClick={onDone}>{tx('Volver', 'Go back')}</Button><Button onClick={submit}>{tx('Guardar pago', 'Save payment')}</Button></>}>
      <div className="space-y-5">
        <Field label={tx('Cantidad', 'Amount')} hint={tx(`Falta ${dollars(left)}. Cámbiala si pagó una parte.`, `${dollars(left)} is left. Change it if they paid part.`)} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} error={tried ? wrong : ''} />
        <Choices<PayMethod> legend={tx('¿Cómo pagó?', 'How did they pay?')} className="grid grid-cols-2 sm:grid-cols-3" items={(Object.keys(payMethods) as PayMethod[]).map((m) => ({ value: m, label: pick(payMethods[m]) }))} value={method} onChange={setMethod} error={tried && !method ? tx('Escoge una.', 'Choose one.') : ''} />
        <Field type="date" label={tx('Fecha', 'Date')} max={today} value={on} onChange={(e) => setOn(e.target.value)} error={tried && late ? tx('Escoge hoy o un día anterior.', 'Choose today or an earlier day.') : ''} />
      </div>
    </Sheet>
  )
}
