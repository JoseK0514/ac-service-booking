import type pg from 'pg'
import { alertFor, alertText, needsAnswer, SECOND_AFTER, type AlertKind } from '../src/domain/alerts.ts'
import { newCode } from '../src/domain/bookings.ts'
import type { Job, State } from '../src/domain/types.ts'
import { MailError, type Mail, type Mailer } from './mail.ts'

// Emails the owner when a customer does something. The alert is saved with the customer's change
// and sent after the customer has an answer, so an email problem never touches a booking.
// The second email is scheduled at Resend and stopped when the owner looks. No timer keeps the database awake.

export interface AlertOptions {
  pool: pg.Pool
  site: string
  owners: string[]
  /** Null when no email service is set up. */
  mailer: Mailer | null
  /** Keeps the server running until this ends, without holding back the answer. */
  defer: (work: Promise<unknown>) => void
  wait?: (ms: number) => Promise<unknown>
}
interface Row { id: string; kind: AlertKind; subject: string; body: string; created_at: Date }

const MINUTE = 60_000
const PAUSES = [1000, 4000]
const failed = (what: string, error: unknown) => console.error(`alerts, ${what}:`, error instanceof Error ? error.message : 'unknown error')

export function createAlerts({ pool, site, owners, mailer, defer, wait = (ms) => new Promise((r) => setTimeout(r, ms)) }: AlertOptions) {
  async function send(mail: Omit<Mail, 'to'>): Promise<string> {
    if (!mailer) throw new Error('no email service')
    for (const pause of [...PAUSES, null]) {
      try { return await mailer.send({ to: owners, ...mail }) } catch (error) {
        if (pause === null || (error instanceof MailError && !error.again)) throw error
        await wait(pause)
      }
    }
    throw new Error('unreachable')
  }

  /** Sends one alert, and schedules its second email. */
  async function sendOne(a: Row, now: number) {
    try {
      await send({ subject: a.subject, text: a.body, key: a.id })
      await pool.query('update alerts set sent_at = $2 where id = $1', [a.id, new Date(now)])
    } catch (error) { return failed('not sent', error) }
    const at = a.created_at.getTime() + SECOND_AFTER
    if (!needsAnswer(a.kind) || at < now + MINUTE) return
    try {
      const second = await send({ subject: `Sin ver / Not seen yet: ${a.subject}`, text: a.body, key: `${a.id}-2`, at })
      await pool.query('update alerts set second_id = $2 where id = $1', [a.id, second])
    } catch (error) { failed('second not scheduled', error) }
  }

  async function deliver(now: number) {
    // Taking a row marks it, so two servers never work on the same one. An alert the owner already saw needs no email.
    const { rows } = await pool.query<Row>(
      `update alerts set tried_at = $1 where id in (
         select id from alerts where sent_at is null and seen_at is null and created_at > $2 and (tried_at is null or tried_at < $3)
         order by created_at limit 5 for update skip locked
       ) returning id, kind, subject, body, created_at`,
      [new Date(now), new Date(now - 23 * 60 * MINUTE), new Date(now - MINUTE)],
    )
    for (const row of rows) await sendOne(row, now)

    const { rows: over } = await pool.query<{ second_id: string }>(
      'update alerts set second_closed = true where second_id is not null and not second_closed and seen_at is not null and created_at > $1 returning second_id',
      [new Date(now - SECOND_AFTER)],
    )
    for (const { second_id } of over) await mailer?.cancel(second_id).catch((error) => failed('second not stopped', error))
  }

  return {
    /** Saves the alert for a customer's change, inside the same transaction. */
    async note(db: pg.ClientBase, before: State, after: State, job: Job, now: number) {
      const kind = alertFor(before, job, now)
      if (!kind) return
      const { subject, body } = alertText(after, job, kind, site)
      await db.query('update alerts set seen_at = $2 where job = $1 and seen_at is null', [job.id, new Date(now)])
      await db.query('insert into alerts (id, job, kind, subject, body, created_at) values ($1, $2, $3, $4, $5, $6)', [newCode(), job.id, kind, subject, body, new Date(now)])
    },
    /** Sends what is waiting, after the answer has left. */
    later: (now: number) => defer(deliver(now).catch((error) => failed('stopped', error))),
    /** The owner opened Today, or answered one job. */
    async seen(now: number, job: string | null = null) {
      const { rowCount } = await pool.query('update alerts set seen_at = $1 where seen_at is null and ($2::text is null or job = $2)', [new Date(now), job])
      return rowCount! > 0
    },
    /** True when the last email to the owner did not leave. */
    async failing(now: number) {
      // One that left seconds ago may still be on its way.
      const { rows } = await pool.query('select sent_at is null as failing from alerts where tried_at < $1 order by created_at desc limit 1', [new Date(now - MINUTE)])
      return rows[0]?.failing === true
    },
  }
}
export type Alerts = ReturnType<typeof createAlerts>
