export type Lang = 'es' | 'en'
export type Text = Record<Lang, string>

export type PriceType = 'fixed' | 'from' | 'perUnit' | 'quote' | 'free'

/** Everything here is a setting the owner edits. The code never supplies an amount. */
export interface Service {
  id: string
  on: boolean
  name: Text
  about: Text
  priceType: PriceType | null
  amount: number | null
  townAmounts: Record<string, number>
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

export interface Town {
  id: string
  name: string
  on: boolean
}

/** One published arrival window. It takes one visit. Times are minutes after midnight. */
export interface Slot {
  id: string
  date: string
  town: string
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
  town: string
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

export interface Settings {
  phone: string
  license: string
  urgentHours: string
  replyBefore: number
  replyBy: number
  replyNextDay: number
  travel: number
  closing: number
  weeksAhead: number
  workDays: number[]
  /** Months to keep a customer's details. Null until the owner chooses. */
  keepMonths: number | null
  towns: Town[]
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
}
