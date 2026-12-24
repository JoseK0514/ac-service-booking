export type Lang = 'es' | 'en'
export type Text = Record<Lang, string>

export type PriceType = 'fixed' | 'from' | 'perUnit' | 'quote' | 'free'

/** Everything here is a setting the owner edits. The code never supplies an amount. */
export interface Service {
  id: string
  on: boolean
  /** Deleted by the owner. It stays only for the jobs that used it. */
  removed: boolean
  name: Text
  about: Text
  priceType: PriceType | null
  amount: number | null
  ivu: 'included' | 'added' | null
  credited: boolean
  covers: Text
  minutes: number
  extraUnitMinutes: number
  asksUnits: boolean
  urgent: boolean
}

/** The price a customer saw. Saved with the request so later edits never change it. */
export interface Price {
  type: PriceType | null
  amount: number | null
  units: number
  ivu: 'included' | 'added' | null
  credited: boolean
  covers: Text
}

/** One published arrival window. It takes one visit. Times are minutes after midnight. */
export interface Slot {
  id: string
  date: string
  start: number
  end: number
}

export type Status =
  | 'requested'
  | 'late'
  | 'offered'
  | 'confirmed'
  | 'followup'
  | 'call'
  | 'completed'
  | 'noshow'
  | 'declined'
  | 'withdrawn'
  | 'canceled'
  | 'blocked'

export type QuoteResult = 'sent' | 'won' | 'lost' | 'silent'
export type UnitType = 'split' | 'central' | 'window' | 'unknown'
export type Floor = 'first' | 'second' | 'apartment'

export interface Details {
  name: string
  phone: string
  address: string
  area: string
  town: string
  landmark: string
  floor: Floor | null
  gate: boolean
}

/** A different time waiting for the other side to accept it. */
export interface Proposal {
  by: 'owner' | 'customer'
  slots: Slot[]
  until: number
}

export interface Job extends Details {
  id: string
  /** Language the customer used. Messages to them follow it. */
  lang: Lang
  /** Private link code. */
  code: string
  key: string
  status: Status
  source: 'web' | 'quick' | 'block' | 'call'
  service: string | null
  units: number
  unitType: UnitType | null
  /** Copies of the chosen windows, so a later week edit never moves a visit. */
  slots: Slot[]
  replyBy: number | null
  proposal: Proposal | null
  price: Price | null
  pin: string
  /** Numbers of the saved photos. In the example preview, the pictures themselves. */
  photos: string[]
  note: string
  bestTime: string
  priority: boolean
  quote: QuoteResult | null
  quoteAt: number | null
  sent: string[]
  createdAt: number
  history: { at: number; who: 'owner' | 'customer' | 'system'; what: Text }[]
}

export interface InvoiceLine {
  what: string
  qty: number
  /** Null until the owner writes it. */
  price: number | null
  taxed: boolean
}
/** What the owner fills in. Issued invoices never change: the owner voids one and makes another. */
export interface InvoiceBody {
  lines: InvoiceLine[]
  /** Starts without tax. The owner adds it and types the percent. */
  ivu: 'added' | 'included' | 'none'
  taxRate: number | null
  /** A visit fee or a deposit already paid. */
  credit: number
  /** Days to pay, counted from the day it goes out. */
  days: number
  /** The payment method in the owner's words, as it prints. */
  payWith: string
  note: string
}
export type PayMethod = 'cash' | 'ath' | 'check' | 'card' | 'transfer' | 'other'
export interface Payment {
  id: string
  on: string
  amount: number
  method: PayMethod
}
export interface Invoice extends InvoiceBody {
  id: string
  /** Every invoice belongs to one job, so its private link and its privacy follow the job. */
  job: string
  number: number | null
  status: 'draft' | 'issued' | 'void'
  lang: Lang
  /** Copied when it goes out. */
  to: { name: string; address: string }
  issued: string | null
  due: string | null
  payments: Payment[]
  reminded: number | null
  createdAt: number
}
/** The owner fills this in. The code never supplies a tax rate. */
export interface Billing {
  taxRate: number | null
  /** Number in Puerto Rico's merchant registry. */
  merchant: string
  days: number | null
  firstNumber: number
  /** Starts the payment line of each new invoice. */
  howToPay: string
  address: string
}

export interface Settings {
  phone: string
  license: string
  urgentHours: string
  replyBefore: number
  replyBy: number
  replyNextDay: number
  travel: number
  weeksAhead: number
  workDays: number[]
  /** Months to keep a customer's details. Null until the owner chooses. */
  keepMonths: number | null
  /** Answers customers' questions on the booking pages. Off until the owner turns it on. */
  assistant: boolean
  billing: Billing
  services: Service[]
  priceLog: { at: number; service: string; from: string; to: string }[]
}

export interface State {
  /** Demo clock, in milliseconds added to the real time. */
  offset: number
  settings: Settings
  /** Windows customers can see. */
  published: Slot[]
  /** Private edits, by the Monday of their week. */
  drafts: Record<string, Slot[]>
  closed: string[]
  jobs: Job[]
  invoices: Invoice[]
}
