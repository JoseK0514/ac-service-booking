import type { ReactNode } from 'react'
import { showPhone } from '../domain/contact'
import { balanceOf, lineTotal, totals } from '../domain/invoices'
import { dollars } from '../domain/pricing'
import { longDate, shortDate } from '../domain/time'
import type { Invoice, Settings } from '../domain/types'
import { useLang } from '../lang'
import { payMethods } from './labels'
import { Brand } from './TopBar'

/** The invoice as the customer gets it, on screen and on paper. */
export function InvoicePaper({ invoice: i, settings, level = 1 }: { invoice: Invoice; settings: Pick<Settings, 'phone' | 'license' | 'billing'>; level?: 1 | 3 }) {
  const { tx, lang, pick } = useLang()
  const { billing } = settings
  const sum = totals(i)
  const left = balanceOf(i)
  const Title = `h${level}` as 'h1' | 'h3'
  const full = (day: string) => `${longDate(day, lang).replace(/^[^,\s]+,?\s/, '')}${lang === 'es' ? ' de' : ','} ${day.slice(0, 4)}`
  const us = [showPhone(settings.phone), settings.license && `${tx('Licencia', 'License')} ${settings.license}`, billing.merchant && `${tx('Registro de comerciante', 'Merchant registry')} ${billing.merchant}`, billing.address].filter(Boolean)
  const money = (label: ReactNode, amount: string, strong = '') => <div className={`flex flex-wrap justify-between gap-x-6 ${strong}`}><dt>{label}</dt><dd className="tabular-nums">{amount}</dd></div>
  return (
    <article className="paper card divide-y divide-line *:px-5 *:py-5 sm:*:px-8">
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
        <div>
          <span className="on-dark inline-flex max-w-full rounded-control bg-night px-3.5 py-2.5 text-white *:flex-wrap"><Brand /></span>
          {us.length > 0 && <ul className="mt-3 text-label text-soft">{us.map((line) => <li key={line}>{line}</li>)}</ul>}
        </div>
        <div className="sm:text-right">
          <Title tabIndex={level === 1 ? -1 : undefined} className="text-h1 tabular-nums">{tx('Factura', 'Invoice')}{i.number && ` ${i.number}`}</Title>
          {i.issued && <p className="text-soft">{full(i.issued)}</p>}
          {i.status !== 'void' && <p className="font-medium">{i.days ? (i.due ? tx(`Vence el ${full(i.due)}`, `Due ${full(i.due)}`) : tx(`Vence a los ${i.days} días`, `Due in ${i.days} days`)) : tx('Se paga al recibirla', 'Due on receipt')}</p>}
        </div>
      </header>
      {i.status === 'void' && <p className="font-medium text-bad">{tx('Anulada. No hay que pagarla.', 'Voided. Nothing to pay.')}</p>}
      {i.to.name && <section><p className="text-label text-soft">{tx('Para', 'Bill to')}</p><p className="text-title">{i.to.name}</p>{i.to.address && <p>{i.to.address}</p>}</section>}
      <section>
        <table className="w-full tabular-nums">
          <thead className="text-left text-label text-soft">
            <tr className="*:pb-2 *:font-normal"><th scope="col">{tx('Trabajo', 'Work')}</th><th scope="col" className="px-4 text-right max-sm:hidden">{tx('Cantidad', 'Quantity')}</th><th scope="col" className="px-4 text-right max-sm:hidden">{tx('Precio', 'Price')}</th><th scope="col" className="text-right">{tx('Total', 'Total')}</th></tr>
          </thead>
          <tbody className="divide-y divide-line border-y border-line">
            {i.lines.map((l, n) => (
              <tr key={n} className="align-top *:py-3">
                <td className="pr-4 break-words">{l.what}{l.qty !== 1 && <span className="block text-label text-soft sm:hidden">{l.qty} × {dollars(l.price ?? 0)}</span>}{i.ivu !== 'none' && !l.taxed && <span className="block text-label text-soft">{tx('Sin IVU', 'No IVU tax')}</span>}</td>
                <td className="px-4 text-right max-sm:hidden">{l.qty}</td>
                <td className="px-4 text-right max-sm:hidden">{dollars(l.price ?? 0)}</td>
                <td className="text-right font-medium">{dollars(lineTotal(l))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-4 ml-auto space-y-1.5 sm:max-w-80">
          {(i.ivu === 'added' || i.credit > 0) && money('Subtotal', dollars(sum.subtotal))}
          {i.ivu === 'added' && money(tx(`IVU ${i.taxRate}%`, `IVU tax ${i.taxRate}%`), dollars(sum.tax))}
          {i.credit > 0 && money(tx('Ya pagado o acreditado', 'Already paid or credited'), `−${dollars(i.credit)}`)}
          {money('Total', dollars(sum.total), `text-h2 ${i.ivu === 'added' || i.credit > 0 ? 'border-t border-ink pt-2.5' : ''}`)}
          {i.ivu === 'included' && money(tx(`Incluye IVU ${i.taxRate}%`, `Includes IVU tax ${i.taxRate}%`), dollars(sum.tax), 'text-label text-soft')}
          {i.payments.map((p) => <div key={p.id}>{money(`${tx('Pago', 'Payment')}, ${shortDate(p.on, lang)}, ${pick(payMethods[p.method])}`, `−${dollars(p.amount)}`, 'text-soft')}</div>)}
          {i.status === 'issued' && i.payments.length > 0 && money(left > 0 ? tx('Por pagar', 'Left to pay') : tx('Pagada', 'Paid'), dollars(left), 'border-t border-ink pt-2.5 text-h2')}
        </dl>
      </section>
      {i.status !== 'void' && i.payWith && <section><p className="text-label text-soft">{tx('Método de pago', 'Payment method')}</p><p className="whitespace-pre-line break-words">{i.payWith}</p></section>}
      {i.note && <section><p className="text-label text-soft">{tx('Nota', 'Note')}</p><p className="whitespace-pre-line">{i.note}</p></section>}
    </article>
  )
}
