import { useState } from 'react'
import { lineTotal, missing, startInvoice, totals } from '../domain/invoices'
import { dollars, hasPrice, parseAmount, priceText } from '../domain/pricing'
import type { Invoice, InvoiceBody, Job } from '../domain/types'
import { useLang } from '../lang'
import { useOwnerStore } from '../store'
import { Button, Check, Choices, Field, Sheet } from '../ui/controls'
import { InvoicePaper } from '../ui/InvoicePaper'
import { dueChoices } from '../ui/labels'
import { parsePercent, useNextNumber } from './BillingSheet'

type Line = { what: string; qty: string; price: string; taxed: boolean }
const typed = (n: number | null) => (n === null ? '' : String(n))
const blank: Line = { what: '', qty: '1', price: '', taxed: true }
export interface NewCustomer { name: string; phone: string; address: string }

/** Writing an invoice, then reading it as the customer will before it goes out. */
export function InvoiceEditor({ id, job, draft, customer, onClose }: { id: string; job: Job; draft?: Invoice; customer: NewCustomer | null; onClose: () => void }) {
  const { tx, lang, pick } = useLang()
  const { state, save } = useOwnerStore()
  const { services } = state.settings
  const [first] = useState<InvoiceBody>(() => draft ?? startInvoice(state, job))
  const [lines, setLines] = useState<Line[]>(first.lines.map((l) => ({ ...l, qty: String(l.qty), price: typed(l.price) })))
  const [f, setF] = useState({ ivu: first.ivu, rate: typed(first.taxRate), credit: first.credit ? String(first.credit) : '', days: first.days, payWith: first.payWith, note: first.note })
  const [mode, setMode] = useState<'edit' | 'read' | 'discard'>('edit')
  const [tried, setTried] = useState(false)
  const next = useNextNumber()

  const qtyOf = (l: Line) => { const n = parseAmount(l.qty); return n && n <= 9999 ? n : undefined }
  const credit = parseAmount(f.credit)
  const rate = parsePercent(f.rate)
  const body: InvoiceBody = { ivu: f.ivu, taxRate: rate ?? null, credit: credit ?? 0, days: f.days, payWith: f.payWith, note: f.note, lines: lines.map((l) => ({ what: l.what.trim(), qty: qtyOf(l) ?? 1, price: parseAmount(l.price) ?? null, taxed: l.taxed })) }
  const total = totals(body).total
  const badRate = f.ivu !== 'none' && !rate
  const broken = credit === undefined || (f.ivu !== 'none' && rate === undefined) || lines.some((l) => !qtyOf(l) || parseAmount(l.price) === undefined)
  const gap = missing(body)
  const set = (n: number, change: Partial<Line>) => setLines(lines.map((l, i) => (i === n ? { ...l, ...change } : l)))
  const store = () => save({ action: 'saveInvoice', invoice: id, job: job.id, customer, body })
  const seen = job.price && hasPrice(job.price) && first.lines[0]?.price === null ? priceText(job.price, lang).main : ''

  if (mode === 'discard')
    return (
      <Sheet title={tx('¿Borrar este borrador?', 'Delete this draft?')} onClose={() => setMode('edit')} footer={<><Button look="secondary" onClick={() => setMode('edit')}>{tx('No, seguir', 'No, keep it')}</Button><Button look="danger" onClick={async () => { if (await save({ action: 'discardInvoice', invoice: id }, tx('Borrador borrado.', 'Draft deleted.'))) onClose() }}>{tx('Borrar borrador', 'Delete draft')}</Button></>}>
        <p>{tx(`La factura de ${job.name} no se ha emitido. El trabajo se queda en tu lista por facturar.`, `The invoice for ${job.name} has not gone out. The job stays on your list to bill.`)}</p>
      </Sheet>
    )
  if (mode === 'read')
    return (
      <Sheet title={tx('Así la recibe el cliente', 'What the customer gets')} onClose={() => setMode('edit')} footer={<><Button look="secondary" onClick={() => setMode('edit')}>{tx('Volver', 'Go back')}</Button><Button onClick={() => save({ action: 'issueInvoice', invoice: id, total })}>{tx(`Emitir factura ${next}`, `Issue invoice ${next}`)}</Button></>}>
        <p className="mb-4">{tx('Después de emitirla no se puede cambiar. Si tiene un error, la anulas y haces otra.', 'Once issued it can’t change. If something is wrong, you void it and make another.')}</p>
        <InvoicePaper level={3} settings={state.settings} invoice={{ ...body, id, job: job.id, number: next, status: 'draft', lang: job.lang, to: { name: job.name, address: [job.address, job.area, job.address && state.settings.towns.find((t) => t.id === job.town)?.name].filter(Boolean).join(', ') }, issued: null, due: null, payments: [], reminded: null, createdAt: 0 }} />
      </Sheet>
    )

  const review = async () => {
    setTried(true)
    if (broken || gap || !job.name) return
    if (await store()) setMode('read')
  }
  return (
    <Sheet title={tx(`Factura para ${job.name || 'el cliente'}`, `Invoice for ${job.name || 'the customer'}`)} onClose={onClose} footer={<>
      <p className="mr-auto" aria-live="polite"><span className="block text-label text-soft">Total</span><span className="text-h2 tabular-nums">{dollars(Math.max(0, total))}</span></p>
      <Button look="secondary" onClick={async () => { setTried(true); if (!broken && (await store())) onClose() }}>{tx('Guardar', 'Save')}</Button>
      <Button onClick={review}>{tx('Revisar', 'Review')}</Button>
    </>}>
      <div className="space-y-7">
        {!job.name && <p className="font-medium text-bad">{tx('Falta el nombre del cliente. Escríbelo en Editar detalles del trabajo.', 'The customer’s name is missing. Add it under Edit details on the job.')}</p>}
        <ol className="divide-y divide-line">
          {lines.map((l, n) => {
            const price = parseAmount(l.price)
            return (
              <li key={n} className="space-y-3 py-5 first:pt-0">
                <Field label={lines.length > 1 ? tx(`Trabajo ${n + 1}`, `Work ${n + 1}`) : tx('Trabajo', 'Work')} maxLength={200} value={l.what} onChange={(e) => set(n, { what: e.target.value })} error={tried && !l.what.trim() ? tx('Escribe qué hiciste.', 'Write what you did.') : ''} />
                {!l.what && <div className="flex flex-wrap gap-x-5">{services.filter((s) => s.on).map((s) => <Button key={s.id} look="quiet" onClick={() => set(n, { what: s.name[job.lang] })}>{pick(s.name)}</Button>)}</div>}
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3">
                  <Field label={tx('Cantidad', 'Quantity')} inputMode="decimal" value={l.qty} onChange={(e) => set(n, { qty: e.target.value })} error={tried && !qtyOf(l) ? tx('Revísala.', 'Check it.') : ''} />
                  <Field label={tx('Precio de cada uno', 'Price for each')} inputMode="decimal" value={l.price} hint={n === 0 && seen ? tx(`El cliente vio: ${seen}`, `The customer saw: ${seen}`) : undefined} onChange={(e) => set(n, { price: e.target.value })} error={tried && (price === null || price === undefined) ? tx('Escribe el precio, solo el número.', 'Enter the price, only the number.') : ''} />
                </div>
                {(lines.length > 1 || l.qty !== '1') && (
                  <div className="flex flex-wrap items-center justify-between gap-x-5">
                    <p className="font-medium tabular-nums">{dollars(lineTotal({ qty: qtyOf(l) ?? 1, price: price ?? 0 }))}</p>
                    {lines.length > 1 && <Button look="remove" onClick={() => setLines(lines.filter((_, i) => i !== n))}>{tx('Quitar', 'Remove')}<span className="sr-only"> {l.what || n + 1}</span></Button>}
                  </div>
                )}
                {lines.length > 1 && f.ivu !== 'none' && <Check label={tx('Lleva IVU', 'IVU tax applies')} checked={l.taxed} onChange={(taxed) => set(n, { taxed })} />}
              </li>
            )
          })}
        </ol>
        {lines.length < 30 && <Button look="secondary" icon="plus" className="-mt-3" onClick={() => setLines([...lines, blank])}>{tx('Añadir trabajo o pieza', 'Add work or a part')}</Button>}

        <div className="space-y-4">
          <Choices legend="IVU" items={[{ value: 'none' as const, label: tx('Sin IVU', 'No IVU') }, { value: 'added' as const, label: tx('Se añade', 'Added') }, { value: 'included' as const, label: tx('Incluido', 'Included') }]} value={f.ivu} onChange={(ivu) => setF({ ...f, ivu })} />
          {f.ivu !== 'none' && <Field label={tx('Por ciento de IVU', 'IVU tax percent')} hint={state.settings.billing.taxRate ? undefined : tx('Si lo guardas en Ajustes, no tienes que escribirlo cada vez.', 'Save it in Settings and you won’t type it each time.')} inputMode="decimal" value={f.rate} onChange={(e) => setF({ ...f, rate: e.target.value })} error={tried && badRate ? tx('Escribe solo el número del por ciento.', 'Enter only the percent number.') : ''} />}
        </div>
        <Choices legend={tx('Tiempo para pagar', 'Time to pay')} className="grid grid-cols-2 sm:grid-cols-4" items={dueChoices.map((d) => ({ value: d.days, label: pick(d.text) }))} value={f.days} onChange={(days) => setF({ ...f, days })} />
        <Field optional label={tx('Ya pagado o acreditado', 'Already paid or credited')} hint={tx('Un depósito o el cargo de la visita. Se resta del total.', 'A deposit or the visit fee. It comes off the total.')} inputMode="decimal" value={f.credit} onChange={(e) => setF({ ...f, credit: e.target.value })} error={tried && (credit === undefined || gap === 'credit') ? (credit === undefined ? tx('Escribe solo el número.', 'Enter only the number.') : tx('Es más que el total.', 'It is more than the total.')) : ''} />
        <Field optional label={tx('Método de pago', 'Payment method')} hint={tx('Sale en la factura como lo escribas.', 'It goes on the invoice as you type it.')} maxLength={200} value={f.payWith} onChange={(e) => setF({ ...f, payWith: e.target.value })} />
        <Field optional multiline label={tx('Nota para el cliente', 'Note for the customer')} hint={tx('Por ejemplo, la garantía o el modelo de la unidad.', 'For example, the warranty or the unit’s model.')} maxLength={500} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
        {draft && <Button look="remove" onClick={() => setMode('discard')}>{tx('Borrar borrador', 'Delete draft')}</Button>}
      </div>
    </Sheet>
  )
}
