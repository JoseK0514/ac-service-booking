import { useState } from 'react'
import { useLang } from '../lang'
import { useOwnerStore } from '../store'
import { Button, Choices, Fact, Facts, Field, Sheet } from '../ui/controls'
import { dueChoices } from '../ui/labels'

/** A typed percent. Nothing typed gives null and a mistake gives undefined. */
export function parsePercent(text: string): number | null | undefined {
  const t = text.replace(/[%\s]/g, '')
  return !t ? null : /^\d{1,2}(\.\d{1,3})?$/.test(t) && Number(t) ? Number(t) : undefined
}

const nextNumber = (first: number, used: (number | null)[]) => Math.max(first, ...used.map((n) => (n ?? 0) + 1))
export function useNextNumber() {
  const { state } = useOwnerStore()
  return nextNumber(state.settings.billing.firstNumber, state.invoices.map((i) => i.number))
}

/** The part of the settings that goes on every invoice. */
export function BillingSettings() {
  const { tx, pick } = useLang()
  const { state } = useOwnerStore()
  const [editing, setEditing] = useState(false)
  const b = state.settings.billing
  const next = useNextNumber()
  const missing = tx('Falta', 'Missing')
  const due = dueChoices.find((d) => d.days === (b.days ?? 0))
  return (
    <section>
      <h2 className="mb-3">{tx('Facturas', 'Invoices')}</h2>
      <Facts className="card px-4 sm:px-5">
        <Fact label={tx('Método de pago', 'Payment method')}>{b.howToPay || tx('Lo escribes en cada factura', 'You type it on each invoice')}</Fact>
        <Fact label="IVU">{b.taxRate ? tx(`${b.taxRate}%, si lo añades`, `${b.taxRate}%, if you add it`) : tx('Las facturas salen sin IVU', 'Invoices go out without it')}</Fact>
        <Fact label={tx('Comerciante', 'Merchant')}>{b.merchant || missing}</Fact>
        <Fact label={tx('Tiempo para pagar', 'Time to pay')}>{due ? pick(due.text) : `${b.days}`}</Fact>
        <Fact label={tx('Próxima', 'Next one')}>{tx(`Factura ${next}`, `Invoice ${next}`)}</Fact>
        {b.address && <Fact label={tx('Dirección', 'Address')}>{b.address}</Fact>}
      </Facts>
      <Button look="secondary" className="mt-4" onClick={() => setEditing(true)}>{tx('Editar facturas', 'Edit invoices')}</Button>
      {editing && <BillingSheet onClose={() => setEditing(false)} />}
    </section>
  )
}

export function BillingSheet({ onClose }: { onClose: () => void }) {
  const { tx, pick } = useLang()
  const { state, save } = useOwnerStore()
  const [f, setF] = useState(() => { const b = state.settings.billing; return { ...b, taxRate: b.taxRate ? String(b.taxRate) : '', firstNumber: String(b.firstNumber), days: b.days ?? 0 } })
  const [tried, setTried] = useState(false)
  const started = state.invoices.some((i) => i.number)
  const rate = parsePercent(f.taxRate)
  const badRate = rate === undefined
  const badNumber = !/^[1-9]\d{0,6}$/.test(f.firstNumber.trim())
  const submit = async () => {
    setTried(true)
    if (badRate || badNumber) return
    if (await save({ action: 'billing', billing: { ...f, taxRate: rate ?? null, firstNumber: Number(f.firstNumber) } }, tx('Datos de factura guardados.', 'Invoice details saved.'))) onClose()
  }
  return (
    <Sheet title={tx('Datos de tus facturas', 'Your invoice details')} onClose={onClose} footer={<><Button look="secondary" onClick={onClose}>{tx('Volver', 'Go back')}</Button><Button onClick={submit}>{tx('Guardar', 'Save')}</Button></>}>
      <div className="space-y-5">
        <Field optional label={tx('Método de pago', 'Payment method')} hint={tx('Cada factura nueva empieza con este texto y lo puedes cambiar en ella.', 'Each new invoice starts with this text, and you can change it there.')} maxLength={200} value={f.howToPay} onChange={(e) => setF({ ...f, howToPay: e.target.value })} />
        <Field optional label={tx('Por ciento de IVU', 'IVU tax percent')} hint={tx('Solo se usa en las facturas donde escojas añadir IVU.', 'Used only on invoices where you choose to add IVU.')} error={tried && badRate ? tx('Escribe solo el número del por ciento.', 'Enter only the percent number.') : ''} inputMode="decimal" value={f.taxRate} onChange={(e) => setF({ ...f, taxRate: e.target.value })} />
        <Field optional label={tx('Registro de comerciante', 'Merchant registry number')} maxLength={40} value={f.merchant} onChange={(e) => setF({ ...f, merchant: e.target.value })} />
        <Choices legend={tx('Tiempo para pagar', 'Time to pay')} items={dueChoices.map((d) => ({ value: d.days, label: pick(d.text) }))} value={f.days} onChange={(days) => setF({ ...f, days })} />
        {!started && <Field label={tx('Número de tu próxima factura', 'Number of your next invoice')} hint={tx('Si ya haces facturas, sigue tu numeración.', 'If you already make invoices, continue your numbers.')} error={tried && badNumber ? tx('Escribe un número entero.', 'Enter a whole number.') : ''} inputMode="numeric" value={f.firstNumber} onChange={(e) => setF({ ...f, firstNumber: e.target.value })} />}
        <Field optional label={tx('Dirección del negocio', 'Business address')} maxLength={200} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
      </div>
    </Sheet>
  )
}
