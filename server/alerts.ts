import type pg from 'pg'
import { alertFor, alertText, isWaiting, needsAnswer, remindAt, SECOND_AFTER, type AlertKind } from '../src/domain/alerts.ts'
import { newCode } from '../src/domain/bookings.ts'
import type { Job, State } from '../src/domain/types.ts'
import { MailError, type Mail, type Mailer } from './mail.ts'

// Emails the owner when a customer does something. The alert is saved with the customer's change
// and sent after the customer has an answer, so an email problem never touches a booking.
// Later emails are scheduled at Resend: a second one, stopped when the owner looks, and a reminder an hour before
// the reply deadline, stopped when he answers. No timer keeps the database awake.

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
interface Row { id: string; kind: AlertKind; subject: string; body: string; created_at: Date; sent_at: Date | null; seen_at: Date | null; remind_at: Date | null; reminder_id: string | null; done_at: Date | null }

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

  /** Sends one alert and schedules what follows it. */
  async function sendOne(a: Row, now: number) {
    if (!a.sent_at && !a.seen_at) {
      await send({ subject: a.subject, text: a.body, key: a.id })
      await pool.query('update alerts set sent_at = $2 where id = $1', [a.id, new Date(now)])
      const at = a.created_at.getTime() + SECOND_AFTER
      if (needsAnswer(a.kind) && at > now + MINUTE) {
        const second = await send({ subject: `Sin ver / Not seen yet: ${a.subject}`, text: a.body, key: `${a.id}-2`, at })
        await pool.query('update alerts set second_id = $2 where id = $1', [a.id, second])
      }
    }
    if (a.remind_at && !a.reminder_id && !a.done_at && a.remind_at.getTime() > now + MINUTE) {
      const reminder = await send({ subject: `Queda 1 hora / 1 hour left: ${a.subject}`, text: a.body, key: `${a.id}-3`, at: a.remind_at.getTime() })
      await pool.query('update alerts set reminder_id = $2 where id = $1', [a.id, reminder])
    }
  }

  async function deliver(now: number) {
    // Taking a row marks it, so two servers never work on the same one. An alert the owner already saw needs only its reminder.
    const { rows } = await pool.query<Row>(
      `update alerts set tried_at = $1 where id in (
         select id from alerts where created_at > $2 and (tried_at is null or tried_at < $3)
           and ((sent_at is null and seen_at is null) or (remind_at > $4 and reminder_id is null and done_at is null))
         order by created_at limit 5 for update skip locked
       ) returning *`,
      [new Date(now), new Date(now - 23 * 60 * MINUTE), new Date(now - MINUTE), new Date(now + MINUTE)],
    )
    for (const row of rows) {
      const error = await sendOne(row, now).catch((e) => e ?? new Error())
      if (error) failed('not sent', error)
      await pool.query('update alerts set failed = $2 where id = $1', [row.id, !!error])
    }

    const { rows: over } = await pool.query<{ mail: string }>(
      'update alerts set second_closed = true where second_id is not null and not second_closed and seen_at is not null and created_at > $1 returning second_id as mail',
      [new Date(now - SECOND_AFTER)],
    )
    const { rows: answered } = await pool.query<{ mail: string }>(
      'update alerts set reminder_closed = true where reminder_id is not null and not reminder_closed and done_at is not null and remind_at > $1 returning reminder_id as mail',
      [new Date(now)],
    )
    for (const { mail } of [...over, ...answered]) await mailer?.cancel(mail).catch((error) => failed('not stopped', error))
  }

  return {
    /** Saves the alert for a customer's change, inside the same transaction. */
    async note(db: pg.ClientBase, before: State, after: State, job: Job, now: number) {
      const kind = alertFor(before, job, now)
      if (!kind) return
      const { subject, body } = alertText(after, job, kind, site)
      await db.query('update alerts set seen_at = coalesce(seen_at, $2), done_at = coalesce(done_at, $2) where job = $1', [job.id, new Date(now)])
      const remind = remindAt(job)
      await db.query('insert into alerts (id, job, kind, subject, body, created_at, remind_at) values ($1, $2, $3, $4, $5, $6, $7)', [newCode(), job.id, kind, subject, body, new Date(now), remind && new Date(remind)])
    },
    /** Sends what is waiting, after the answer has left. */
    later: (now: number) => defer(deliver(now).catch((error) => failed('stopped', error))),
    /** The owner opened Today, or answered one job. */
    async seen(now: number, job: string | null = null) {
      const { rowCount } = await pool.query('update alerts set seen_at = $1 where seen_at is null and ($2::text is null or job = $2)', [new Date(now), job])
      return rowCount! > 0
    },
    /** Marks the reminders of every job that no longer waits for the owner. */
    async answered(state: State, now: number) {
      const { rowCount } = await pool.query('update alerts set done_at = $1 where done_at is null and remind_at > $1 and job <> all($2)', [new Date(now), state.jobs.filter(isWaiting).map((j) => j.id)])
      return rowCount! > 0
    },
    /** True when the last email to the owner did not leave. */
    async failing(now: number) {
      // A server that stopped halfway marks nothing. After a minute that counts as failed too.
      const { rows } = await pool.query('select failed or (sent_at is null and seen_at is null and tried_at < $1) as failing from alerts where tried_at is not null order by created_at desc limit 1', [new Date(now - MINUTE)])
      return rows[0]?.failing === true
    },
  }
}
export type Alerts = ReturnType<typeof createAlerts>
