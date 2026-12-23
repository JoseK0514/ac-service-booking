import { createHmac } from 'node:crypto'
import type pg from 'pg'
import { dateOf } from '../src/domain/time.ts'

// Stops programs that send many requests with invented numbers. Each one would hold a time and email the owner.
// Many phones can share one address in Puerto Rico's mobile networks, so the limit for one address is loose.

const HOUR = 3600_000
const VISITOR = { hour: 5, day: 12 }
const EVERYONE = { hour: 12, day: 30 }

/** Thrown inside the save, so the request is not kept. */
export class Flood extends Error {}

/** One home has many IPv6 addresses. Their first half is the same. */
export function network(ip: string) {
  if (!ip.includes(':')) return ip
  const start = ip.split('::')[0].split(':').slice(0, 4)
  return [...start, '0', '0', '0', '0'].slice(0, 4).map((part) => parseInt(part || '0', 16)).join(':')
}

/** Runs with each request and each time the owner looks, so no code stays much longer than a day. */
export const forget = (db: Pick<pg.Pool, 'query'>, now: number) => db.query('delete from request_counts where at < $1', [new Date(now - 24 * HOUR)])

export const createLimits = (secret: string) => ({
  /** Counts one new request, inside the same transaction. */
  async count(db: pg.ClientBase, headers: Headers, now: number) {
    // Vercel writes this header itself. A visitor cannot fake it.
    const ip = headers.get('x-real-ip') ?? 'unknown'
    const visitor = createHmac('sha256', secret).update(`${dateOf(now)} ${network(ip)}`).digest('hex').slice(0, 24)
    await forget(db, now)
    await db.query('insert into request_counts (visitor, at) values ($1, $2)', [visitor, new Date(now)])
    const { rows } = await db.query(
      `select count(*) filter (where visitor = $1 and at > $2)::int as mine_hour, count(*) filter (where visitor = $1)::int as mine_day,
              count(*) filter (where at > $2)::int as all_hour, count(*)::int as all_day from request_counts`,
      [visitor, new Date(now - HOUR)],
    )
    const n = rows[0]
    if (n.mine_hour > VISITOR.hour || n.mine_day > VISITOR.day) throw new Flood('one visitor')
    if (n.all_hour > EVERYONE.hour || n.all_day > EVERYONE.day) throw new Flood('everyone')
  },
})
export type Limits = ReturnType<typeof createLimits>
