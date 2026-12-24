import { createHmac } from 'node:crypto'
import type pg from 'pg'
import { dateOf } from '../src/domain/time.ts'

// Stops programs that send many requests with invented numbers. Each one would hold a time and email the owner.
// Many phones can share one address in Puerto Rico's mobile networks, so the limit for one address is loose.

const HOUR = 3600_000
const VISITOR = { hour: 5, day: 12 }
const EVERYONE = { hour: 12, day: 30 }
// Each question to the assistant costs money. These stop a program from running up the bill.
const ASKING = { hour: 15, day: 30 }
const ALL_ASKING = { hour: 40, day: 120 }

/** Thrown inside the save, so the request is not kept. */
export class Flood extends Error {}

/** One home has many IPv6 addresses. Their first half is the same. */
export function network(ip: string) {
  if (!ip.includes(':')) return ip
  const start = ip.split('::')[0].split(':').slice(0, 4)
  return [...start, '0', '0', '0', '0'].slice(0, 4).map((part) => parseInt(part || '0', 16)).join(':')
}

/** Runs with each request and each time the owner looks, so no code stays much longer than a day. */
export async function forget(db: Pick<pg.Pool, 'query'>, now: number) {
  for (const table of ['request_counts', 'question_counts']) await db.query(`delete from ${table} where at < $1`, [new Date(now - 24 * HOUR)])
}

type Most = { hour: number; day: number }

export function createLimits(secret: string) {
  async function count(db: Pick<pg.Pool, 'query'>, table: 'request_counts' | 'question_counts', one: Most, all: Most, headers: Headers, now: number) {
    // Vercel writes this header itself. A visitor cannot fake it.
    const ip = headers.get('x-real-ip') ?? 'unknown'
    const visitor = createHmac('sha256', secret).update(`${dateOf(now)} ${network(ip)}`).digest('hex').slice(0, 24)
    await forget(db, now)
    await db.query(`insert into ${table} (visitor, at) values ($1, $2)`, [visitor, new Date(now)])
    const { rows } = await db.query(
      `select count(*) filter (where visitor = $1 and at > $2)::int as mine_hour, count(*) filter (where visitor = $1)::int as mine_day,
              count(*) filter (where at > $2)::int as all_hour, count(*)::int as all_day from ${table}`,
      [visitor, new Date(now - HOUR)],
    )
    const n = rows[0]
    if (n.mine_hour > one.hour || n.mine_day > one.day) throw new Flood('one visitor')
    if (n.all_hour > all.hour || n.all_day > all.day) throw new Flood('everyone')
  }
  return {
    /** Counts one new request, inside the same transaction. */
    count: (db: pg.ClientBase, headers: Headers, now: number) => count(db, 'request_counts', VISITOR, EVERYONE, headers, now),
    /** Counts one question to the assistant, before it is sent on. */
    ask: (db: Pick<pg.Pool, 'query'>, headers: Headers, now: number) => count(db, 'question_counts', ASKING, ALL_ASKING, headers, now),
  }
}
export type Limits = ReturnType<typeof createLimits>
