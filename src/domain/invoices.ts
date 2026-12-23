import { blankJob, type Problem } from './bookings.ts'
import { normalizePhone } from './contact.ts'
import { addDays, dateOf } from './time.ts'
import type { Billing, Invoice, InvoiceBody, Job, Payment, State, Text } from './types.ts'

// Invoices: what the owner bills, what is paid and what is late. Amounts come from the owner only.

const no = (problem: Problem) => ({ ok: false as const, problem })
type Answer = { ok: true; state: State } | { ok: false; problem: Problem }

const cents = (dollars: number) => Math.round(dollars * 100)
const lineCents = (l: { qty: number; price: number | null }) => Math.round((cents(l.price ?? 0) * Math.round(l.qty * 100)) / 100)
export const lineTotal = (l: { qty: number; price: number | null }) => lineCents(l) / 100

export const blankBilling = (): Billing => ({ taxRate: null, merchant: '', days: null, firstNumber: 1, howToPay: '', address: '' })

export interface Totals { subtotal: number; tax: number; gross: number; total: number }

/** Adds everything up in cents. A visit fee or a deposit comes off after the tax. */
export function totals(body: InvoiceBody, taxRate: number | null): Totals {
  const sum = (lines: InvoiceBody['lines']) => lines.reduce((n, l) => n + lineCents(l), 0)
  const subtotal = sum(body.lines)
  const taxable = sum(body.lines.filter((l) => l.taxed))
  const rate = (taxRate ?? 0) / 100
  const tax = body.ivu === 'added' ? Math.round(taxable * rate) : body.ivu === 'included' ? Math.round(taxable - taxable / (1 + rate)) : 0
  const gross = subtotal + (body.ivu === 'added' ? tax : 0)
  return { subtotal: subtotal / 100, tax: tax / 100, gross: gross / 100, total: (gross - cents(body.credit)) / 100 }
}

export const invoiceTotal = (i: Invoice) => totals(i, i.taxRate).total
export const paidOf = (i: Invoice) => i.payments.reduce((n, p) => n + cents(p.amount), 0) / 100
export const balanceOf = (i: Invoice) => (cents(invoiceTotal(i)) - cents(paidOf(i))) / 100

export type InvoiceState = 'draft' | 'due' | 'partial' | 'overdue' | 'paid' | 'void'
export function invoiceState(i: Invoice, today: string): InvoiceState {
  if (i.status !== 'issued') return i.status
  if (balanceOf(i) <= 0) return 'paid'
  if (i.due! < today) return 'overdue'
  return i.payments.length ? 'partial' : 'due'
}
const DAY = 86400_000
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)

/** An issued invoice with money still to come. It keeps the customer's details from being erased. */
const owing = (i: Invoice) => i.status === 'issued' && balanceOf(i) > 0
export const owes = (state: State, job: string) => state.invoices.some((i) => i.job === job && owing(i))

/** What the owner sees first when billing a job. Nothing here is guessed: a price that is not final stays blank. */
export function startInvoice(state: State, job: Job): InvoiceBody {
  const service = state.settings.services.find((s) => s.id === job.service)
  const p = job.price
  const known = p && (p.type === 'fixed' || p.type === 'perUnit') && !state.invoices.some((i) => i.job === job.id && i.status !== 'void')
  const credit = p?.credited ? state.invoices.filter((i) => i.job === job.id && i.status === 'issued').reduce((n, i) => n + cents(paidOf(i)), 0) / 100 : 0
  return {
    lines: [{ what: service?.name[job.lang] ?? '', qty: known && p.type === 'perUnit' ? p.units : 1, price: known ? p.amount : null, taxed: true }],
    ivu: p?.ivu ?? null,
    credit,
    days: state.settings.billing.days ?? 0,
    note: '',
  }
}

/** The first thing missing before the invoice can go out. */
export function missing(body: InvoiceBody, taxRate: number | null): 'lines' | 'price' | 'ivu' | 'rate' | 'credit' | null {
  if (!body.lines.length || body.lines.some((l) => !l.what)) return 'lines'
  if (body.lines.some((l) => l.price === null)) return 'price'
  if (!body.ivu) return 'ivu'
  if (body.ivu !== 'none' && taxRate === null) return 'rate'
  return totals(body, taxRate).total < 0 ? 'credit' : null
}

export type InvoiceAction =
  /** With `customer`, the job is new: work billed without a visit. */
  | { action: 'saveInvoice'; invoice: string; job: string; customer: { name: string; phone: string; address: string } | null; body: InvoiceBody }
  /** `total` is the amount the owner was looking at. */
  | { action: 'issueInvoice'; invoice: string; total: number }
  | { action: 'discardInvoice' | 'voidInvoice'; invoice: string }
  | { action: 'pay'; invoice: string; payment: Payment }
  | { action: 'unpay'; invoice: string; payment: string }
  | { action: 'reminded'; invoices: string[] }
  | { action: 'billing'; billing: Billing }

export function invoiceAct(state: State, a: InvoiceAction, now: number): Answer {
  const done: Answer = { ok: true, state }
  const today = dateOf(now)

  if (a.action === 'billing') return { ok: true, state: { ...state, settings: { ...state.settings, billing: a.billing } } }
  if (a.action === 'reminded')
    return { ok: true, state: { ...state, invoices: state.invoices.map((i) => (a.invoices.includes(i.id) && owing(i) ? { ...i, reminded: now } : i)) } }

  const old = state.invoices.find((i) => i.id === a.invoice)
  const swap = (next: Invoice, what?: Text): Answer => ({
    ok: true,
    state: {
      ...state,
      invoices: state.invoices.map((i) => (i === old ? next : i)),
      jobs: what ? state.jobs.map((j) => (j.id === next.job ? { ...j, history: [...j.history, { at: now, who: 'owner' as const, what }] } : j)) : state.jobs,
    },
  })

  if (a.action === 'saveInvoice') {
    if (old) return old.status === 'draft' && old.job === a.job ? swap({ ...old, ...a.body }) : no('not-allowed')
    let { jobs } = state
    let job = jobs.find((j) => j.id === a.job)
    if (!job && a.customer) {
      const phone = a.customer.phone ? normalizePhone(a.customer.phone) : ''
      if (phone === null) return no('phone')
      if (!a.customer.name) return no('missing')
      job = blankJob(now, { id: a.job, source: 'quick', status: 'completed', name: a.customer.name, phone, address: a.customer.address, history: [{ at: now, who: 'owner', what: { es: 'Añadiste este trabajo para facturarlo.', en: 'You added this job to bill it.' } }] })
      jobs = [...jobs, job]
    }
    if (!job || job.status === 'blocked' || (!job.name && !job.phone)) return no('not-allowed')
    const invoice: Invoice = { ...a.body, id: a.invoice, job: job.id, number: null, status: 'draft', lang: job.lang, to: { name: '', address: '' }, taxRate: null, issued: null, due: null, payments: [], reminded: null, createdAt: now }
    return { ok: true, state: { ...state, jobs, invoices: [...state.invoices, invoice] } }
  }

  if (!old) return a.action === 'discardInvoice' ? done : no('not-allowed')
  const n = old.number
  switch (a.action) {
    case 'discardInvoice':
      return old.status === 'draft' ? { ok: true, state: { ...state, invoices: state.invoices.filter((i) => i !== old) } } : no('not-allowed')
    case 'issueInvoice': {
      if (old.status === 'issued') return done
      const job = state.jobs.find((j) => j.id === old.job)
      const { billing } = state.settings
      if (old.status !== 'draft' || !job) return no('not-allowed')
      if (!job.name || missing(old, billing.taxRate)) return no('missing')
      const taxRate = old.ivu === 'none' ? null : billing.taxRate
      // Another device may have changed a line or the tax since the owner looked.
      if (cents(totals(old, taxRate).total) !== cents(a.total)) return no('price-changed')
      const number = Math.max(billing.firstNumber, ...state.invoices.map((i) => (i.number ?? 0) + 1))
      const town = state.settings.towns.find((t) => t.id === job.town)?.name
      return swap(
        { ...old, status: 'issued', number, taxRate, lang: job.lang, to: { name: job.name, address: [job.address, job.area, job.address && town].filter(Boolean).join(', ') }, issued: today, due: addDays(today, old.days) },
        { es: `Emitiste la factura ${number}.`, en: `You issued invoice ${number}.` },
      )
    }
    case 'voidInvoice':
      if (old.status === 'void') return done
      // The number stays used, so the owner's records have no gap.
      return old.status !== 'issued' || old.payments.length ? no('not-allowed') : swap({ ...old, status: 'void' }, { es: `Anulaste la factura ${n}.`, en: `You voided invoice ${n}.` })
    case 'pay': {
      if (old.payments.some((p) => p.id === a.payment.id)) return done
      if (old.status !== 'issued' || a.payment.on > today) return no('not-allowed')
      if (cents(a.payment.amount) > cents(balanceOf(old))) return no('amount')
      return swap({ ...old, payments: [...old.payments, a.payment] }, { es: `Anotaste un pago de la factura ${n}.`, en: `You recorded a payment on invoice ${n}.` })
    }
    case 'unpay':
      if (!old.payments.some((p) => p.id === a.payment)) return done
      return swap({ ...old, payments: old.payments.filter((p) => p.id !== a.payment) }, { es: `Quitaste un pago de la factura ${n}.`, en: `You removed a payment from invoice ${n}.` })
  }
}

/** What is owed in all, and how much of it is late. */
export function owed(state: State, today: string) {
  const open = state.invoices.filter(owing)
  const add = (list: Invoice[]) => list.reduce((n, i) => n + cents(balanceOf(i)), 0) / 100
  return { total: add(open), overdue: add(open.filter((i) => i.due! < today)) }
}

/** The owner's mark for finished work that needs no invoice. It sits with the marks for sent messages. */
export const NO_BILL = 'nobill'
/** Finished work without an invoice. An estimate waits until the customer hires the job. */
export const toBill = (state: State) =>
  state.jobs.filter((j) =>
    j.status === 'completed' && !!(j.name || j.phone) && !j.sent.includes(NO_BILL)
    && (j.quote === 'won' || (!j.quote && j.price?.type !== 'free'))
    && !state.invoices.some((i) => i.job === j.id && i.status !== 'void' && (j.quote !== 'won' || i.createdAt >= (j.quoteAt ?? 0))))

export type ReminderTone = 'gentle' | 'neutral' | 'firm'
export interface Debt { phone: string; name: string; job: string; lang: Invoice['lang']; invoices: Invoice[]; total: number; days: number; tone: ReminderTone; paidOn: string | null; reminded: number | null }

/** One entry per customer with late invoices, the latest first. The tone follows how they paid before. */
export function debts(state: State, today: string): Debt[] {
  const person = new Map(state.jobs.map((j) => [j.id, j.phone || j.id]))
  const groups = new Map<string, Invoice[]>()
  for (const i of state.invoices) if (i.status === 'issued') groups.set(person.get(i.job)!, [...(groups.get(person.get(i.job)!) ?? []), i])
  return [...groups.values()].flatMap((all) => {
    const late = all.filter((i) => owing(i) && i.due! < today).sort((a, b) => a.due!.localeCompare(b.due!))
    if (!late.length) return []
    const last = (i: Invoice) => i.payments.reduce((d, p) => (p.on > d ? p.on : d), '')
    // Only invoices with an ending count: paid, or already late.
    const ended = all.filter((i) => !owing(i) || late.includes(i))
    const onTime = ended.filter((i) => !owing(i) && last(i) <= i.due!).length / ended.length
    const recent = all.map(last).sort().at(-1)!
    const job = state.jobs.find((j) => j.id === late[0].job)!
    return [{
      phone: job.phone, name: job.name, job: job.id, lang: late[0].lang, invoices: late,
      total: late.reduce((n, i) => n + cents(balanceOf(i)), 0) / 100,
      days: daysBetween(late[0].due!, today),
      tone: ended.length < 3 ? 'neutral' as const : onTime >= 0.75 ? 'gentle' as const : onTime < 0.5 ? 'firm' as const : 'neutral' as const,
      paidOn: recent && daysBetween(recent, today) <= 14 ? recent : null,
      reminded: late.every((i) => i.reminded) ? Math.max(...late.map((i) => i.reminded!)) : null,
    }]
  }).sort((a, b) => b.days - a.days)
}

/** Drafts go. An issued invoice keeps its number, work and amounts, without the person. */
export const forget = (invoices: Invoice[], jobs: string[]): Invoice[] =>
  !invoices.some((i) => jobs.includes(i.job)) ? invoices : invoices.flatMap((i) => (!jobs.includes(i.job) ? [i] : i.status === 'draft' ? [] : [{ ...i, to: { name: '', address: '' }, note: '' }]))


