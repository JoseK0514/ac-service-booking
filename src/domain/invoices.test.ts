import { describe, expect, it } from 'vitest'
import { blankJob } from './bookings.ts'
import { customerView } from './customer.ts'
import { balanceOf, debts, invoiceAct, invoiceState, owed, startInvoice, toBill, totals, type InvoiceAction } from './invoices.ts'
import { ownerAct } from './owner.ts'
import { eraseOld } from './privacy.ts'
import { defaultSettings } from './seed.ts'
import { addDays, at } from './time.ts'
import type { InvoiceBody, Job, Price, State } from './types.ts'

// Amounts here are made up to test the sums. None of them is a price of the business.

const TODAY = '2027-02-02'
const now = at(TODAY, 600)
const job = (id: string, f: Partial<Job> = {}): Job => blankJob(now, { id, name: `${id} Demo`, phone: '+17875550177', address: 'Calle Prueba 5', town: 'caguas', service: 'repair', status: 'completed', ...f })
const body = (f: Partial<InvoiceBody> = {}): InvoiceBody => ({ lines: [{ what: 'Trabajo', qty: 1, price: 100, taxed: true }], ivu: 'none', taxRate: 10, credit: 0, days: 15, payWith: '', note: '', ...f })
const base = (jobs = [job('ana')]): State => ({ offset: 0, settings: { ...defaultSettings(), billing: { taxRate: 10, merchant: 'M-1', days: 15, firstNumber: 40, howToPay: 'ATH Demo', address: '' } }, published: [], drafts: {}, closed: [], jobs, invoices: [] })
const must = (s: State, a: InvoiceAction, t = now): State => { const r = invoiceAct(s, a, t); if (!r.ok) throw new Error(r.problem); return r.state }
const problem = (s: State, a: InvoiceAction, t = now) => { const r = invoiceAct(s, a, t); return r.ok ? null : r.problem }
const draft = (s: State, id: string, b = body(), j = 'ana', t = now) => must(s, { action: 'saveInvoice', invoice: id, job: j, customer: null, body: b }, t)
const issue = (s: State, id: string, total: number, b = body(), j = 'ana', t = now) => must(draft(s, id, b, j, t), { action: 'issueInvoice', invoice: id, total }, t)
const pay = (id: string, p: string, amount: number, on = TODAY): InvoiceAction => ({ action: 'pay', invoice: id, payment: { id: p, on, amount, method: 'cash' } })

describe('sums', () => {
  const lines = [{ what: 'a', qty: 3, price: 19.99, taxed: true }, { what: 'b', qty: 1.5, price: 10.01, taxed: false }]
  it('adds the tax only to taxed lines, in whole cents', () => {
    expect(totals(body({ lines, ivu: 'added' }))).toEqual({ subtotal: 74.99, tax: 6, gross: 80.99, total: 80.99 })
  })
  it('shows the tax inside a price that includes it', () => {
    expect(totals(body({ lines: [{ what: 'a', qty: 1, price: 110, taxed: true }], ivu: 'included' }))).toEqual({ subtotal: 110, tax: 10, gross: 110, total: 110 })
  })
  it('takes the credit off after the tax', () => {
    expect(totals(body({ ivu: 'added', credit: 25.5 })).total).toBe(84.5)
  })
})

describe('starting from a job', () => {
  const price = (p: Partial<Price>): Price => ({ type: 'fixed', amount: 80, units: 2, ivu: 'added', credited: false, covers: { es: '', en: '' }, ...p })
  it('copies a fixed or per-unit price and leaves the others blank', () => {
    const start = (p: Price | null) => startInvoice(base(), job('ana', { price: p })).lines[0]
    expect(start(price({}))).toMatchObject({ what: 'Reparar un aire', qty: 1, price: 80 })
    expect(start(price({ type: 'perUnit' }))).toMatchObject({ qty: 2, price: 80 })
    for (const p of [price({ type: 'from' }), price({ type: 'quote', amount: null }), price({ amount: null }), null]) expect(start(p).price).toBeNull()
  })
  it('starts without tax, with the owner’s percent and payment text ready to change', () => {
    expect(startInvoice(base(), job('ana'))).toMatchObject({ ivu: 'none', taxRate: 10, payWith: 'ATH Demo' })
    expect(startInvoice(base(), job('ana', { price: price({}) })).ivu).toBe('added')
  })
  it('credits what the customer paid for the visit', () => {
    const ana = job('ana', { price: price({ credited: true }) })
    const s = must(issue(base([ana]), 'visit', 80, body({ lines: [{ what: 'Visita', qty: 1, price: 80, taxed: false }] })), pay('visit', 'p1', 80))
    expect(startInvoice(s, ana)).toMatchObject({ credit: 80, lines: [{ price: null }] })
  })
})

describe('issuing', () => {
  it('needs every price, a percent when there is tax and the total the owner saw', () => {
    const start = (b: Partial<InvoiceBody>) => problem(draft(base(), 'a', body(b)), { action: 'issueInvoice', invoice: 'a', total: 100 })
    expect(start({ lines: [] })).toBe('missing')
    expect(start({ lines: [{ what: 'x', qty: 1, price: null, taxed: true }] })).toBe('missing')
    expect(start({ credit: 200 })).toBe('missing')
    expect(start({ ivu: 'added' })).toBe('price-changed')
    expect(start({ ivu: 'added', taxRate: null })).toBe('missing')
    expect(start({ taxRate: null })).toBeNull()
  })
  it('numbers in order from the owner’s first number and never reuses one', () => {
    let s = issue(issue(base(), 'a', 100), 'b', 100)
    s = must(s, { action: 'voidInvoice', invoice: 'b' })
    s = issue(s, 'c', 100)
    expect(s.invoices.map((i) => i.number)).toEqual([40, 41, 42])
    // The same tap twice changes nothing.
    expect(must(s, { action: 'issueInvoice', invoice: 'c', total: 100 })).toBe(s)
  })
  it('keeps its own rate, name and address after later changes', () => {
    let s = issue(base(), 'a', 110, body({ ivu: 'added' }))
    s = { ...s, settings: { ...s.settings, billing: { ...s.settings.billing, taxRate: 20 } }, jobs: [job('ana', { name: 'Otra Demo' })] }
    expect(s.invoices[0]).toMatchObject({ taxRate: 10, to: { name: 'ana Demo', address: 'Calle Prueba 5, Caguas' }, issued: TODAY, due: '2027-02-17' })
    expect(balanceOf(s.invoices[0])).toBe(110)
    expect(problem(s, { action: 'saveInvoice', invoice: 'a', job: 'ana', customer: null, body: body() })).toBe('not-allowed')
    expect(problem(s, { action: 'discardInvoice', invoice: 'a' })).toBe('not-allowed')
  })
  it('bills work that had no visit', () => {
    const add = (phone: string, name = 'Rosa Demo') => ({ action: 'saveInvoice' as const, invoice: 'a', job: 'new', customer: { name, phone, address: '' }, body: body() })
    expect(problem(base(), add('123'))).toBe('phone')
    expect(problem(base(), add('', ''))).toBe('missing')
    const s = must(must(base(), add('787-555-0188')), add('787-555-0188'))
    expect(s.jobs.at(-1)).toMatchObject({ id: 'new', status: 'completed', phone: '+17875550188' })
    expect([s.jobs.length, s.invoices.length]).toEqual([2, 1])
  })
})

describe('payments', () => {
  it('counts parts, refuses too much and saves a repeated tap once', () => {
    let s = issue(base(), 'a', 100)
    const state = (day = TODAY) => invoiceState(s.invoices[0], day)
    expect([state(), state('2027-02-17'), state('2027-02-18')]).toEqual(['due', 'due', 'overdue'])
    s = must(must(s, pay('a', 'p1', 60.1)), pay('a', 'p1', 60.1))
    expect([state(), balanceOf(s.invoices[0])]).toEqual(['partial', 39.9])
    expect(problem(s, pay('a', 'p2', 39.91))).toBe('amount')
    expect(problem(s, pay('a', 'p2', 5, addDays(TODAY, 1)))).toBe('not-allowed')
    expect(problem(s, { action: 'voidInvoice', invoice: 'a' })).toBe('not-allowed')
    s = must(s, pay('a', 'p2', 39.9))
    expect([state('2027-09-01'), owed(s, '2027-09-01')]).toEqual(['paid', { total: 0, overdue: 0 }])
    s = must(s, { action: 'unpay', invoice: 'a', payment: 'p2' })
    expect(owed(s, '2027-09-01')).toEqual({ total: 39.9, overdue: 39.9 })
  })
})

describe('reminders', () => {
  /** Past invoices: paid on time or late. */
  const past = (onTime: number, late: number) => {
    let s = base()
    for (let n = 0; n < onTime + late; n++) {
      const t = at(addDays(TODAY, -200), 600)
      s = issue(s, `old${n}`, 100, body(), 'ana', t)
      const on = addDays(TODAY, n < onTime ? -190 : -150)
      s = must(s, pay(`old${n}`, `p${n}`, 100, on), at(TODAY, 0))
    }
    return issue(issue(s, 'x', 100, body(), 'ana', at(addDays(TODAY, -30), 600)), 'y', 50, body({ lines: [{ what: 'b', qty: 1, price: 50, taxed: true }] }), 'ana', at(addDays(TODAY, -20), 600))
  }
  it('makes one reminder for each customer, with a tone from how they paid before', () => {
    expect(debts(past(0, 0), TODAY)).toMatchObject([{ total: 150, days: 15, tone: 'neutral', invoices: [{ id: 'x' }, { id: 'y' }], paidOn: null }])
    expect(debts(past(8, 0), TODAY)[0].tone).toBe('gentle')
    expect(debts(past(1, 3), TODAY)[0].tone).toBe('firm')
  })
  it('notes a recent payment and the last reminder', () => {
    const s = must(must(past(0, 0), pay('x', 'pp', 10, addDays(TODAY, -3))), { action: 'reminded', invoices: ['x', 'y'] })
    expect(debts(s, TODAY)[0]).toMatchObject({ paidOn: addDays(TODAY, -3), reminded: now, total: 140 })
  })
})

it('lists finished work to bill, without open estimates or free visits', () => {
  const free: Price = { type: 'free', amount: null, units: 1, ivu: null, credited: false, covers: { es: '', en: '' } }
  const s = base([job('ana'), job('sent', { quote: 'sent' }), job('won', { quote: 'won', quoteAt: now }), job('free', { price: free }), job('skip', { sent: ['nobill'] }), job('open', { status: 'confirmed' })])
  expect(toBill(s).map((j) => j.id)).toEqual(['ana', 'won'])
  expect(toBill(draft(s, 'a')).map((j) => j.id)).toEqual(['won'])
})

describe('privacy', () => {
  it('a customer sees only their own issued invoices', () => {
    const s = must(draft(issue(issue(base([job('ana'), job('luis')]), 'a', 100, body({ payWith: 'Cheque Demo' })), 'l', 100, body({ note: 'Nota de Luis' }), 'luis'), 'secret'), { action: 'reminded', invoices: ['a'] })
    const code = (id: string) => s.jobs.find((j) => j.id === id)!.code
    const view = customerView(s, code('ana'), now)
    expect(view.invoices.map((i) => [i.id, i.reminded])).toEqual([['a', null]])
    expect(view.invoices[0].payWith).toBe('Cheque Demo')
    expect(view.settings.billing).toMatchObject({ howToPay: '', taxRate: null, firstNumber: 1 })
    expect(JSON.stringify(view)).not.toContain('luis')
    for (const other of [customerView(s, null, now), customerView(base(), base().jobs[0].code, now)]) {
      expect(other.invoices).toEqual([])
      expect(other.settings.billing).toMatchObject({ merchant: '', howToPay: '', taxRate: null })
    }
  })
  it('keeps who owes money, then erases the person and keeps the amounts', () => {
    let s = draft(issue(base(), 'a', 100, body({ note: 'Privada' })), 'b')
    const erase = () => ownerAct(s, { action: 'erase', id: 'ana' }, now)
    expect(erase()).toMatchObject({ ok: false })
    const later = now + 400 * 86400_000
    expect(eraseOld(s, later, 6)).toBe(s)
    s = must(s, pay('a', 'p1', 100))
    for (const next of [eraseOld(s, later, 6), (erase() as { state: State }).state]) {
      expect(next.jobs[0].name).toBe('')
      expect(next.invoices).toMatchObject([{ id: 'a', number: 40, to: { name: '', address: '' }, note: '', payments: [{ amount: 100 }] }])
    }
  })
})
