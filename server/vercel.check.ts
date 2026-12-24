import { createServer, type AddressInfo, type Socket } from 'node:net'
import pg from 'pg'
import { expect, inject, it, vi } from 'vitest'
import { vercelPool } from './vercel.ts'

it('keeps working after the database closes an idle connection', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const pool = vercelPool(inject('url'))
  const admin = new pg.Client({ connectionString: inject('url') })
  await admin.connect()
  try {
    const { rows } = await pool.query<{ pid: number }>('select pg_backend_pid() as pid')
    await admin.query('select pg_terminate_backend($1)', [rows[0].pid])
    await vi.waitFor(() => expect(log).toHaveBeenCalledWith('Idle database connection closed:', '57P01'))
    expect((await pool.query('select 1 as ok')).rows).toEqual([{ ok: 1 }])
  } finally {
    await admin.end()
    await pool.end()
    log.mockRestore()
  }
})

it('fails only the request whose connection the database closes', async () => {
  const pool = vercelPool(inject('url'))
  const admin = new pg.Client({ connectionString: inject('url') })
  await admin.connect()
  try {
    const db = await pool.connect()
    const { rows } = await db.query<{ pid: number }>('select pg_backend_pid() as pid')
    const closed = new Promise((resolve) => db.once('end', resolve))
    const waiting = expect(db.query('select pg_sleep(30)')).rejects.toThrow()
    await admin.query('select pg_terminate_backend($1)', [rows[0].pid])
    await waiting
    await closed
    db.release(true)
    expect((await pool.query('select 1 as ok')).rows).toEqual([{ ok: 1 }])
  } finally {
    await admin.end()
    await pool.end()
  }
})

it('stops waiting for a database that never answers', async () => {
  const open = new Set<Socket>()
  const silent = createServer((socket) => open.add(socket.on('error', () => {}))).listen(0, '127.0.0.1')
  await new Promise((resolve) => silent.once('listening', resolve))
  const pool = vercelPool(`postgres://nobody@127.0.0.1:${(silent.address() as AddressInfo).port}/none`)
  expect(pool.options.connectionTimeoutMillis).toBe(10_000)
  pool.options.connectionTimeoutMillis = 200
  await expect(pool.query('select 1')).rejects.toThrow(/timeout/)
  await pool.end()
  for (const socket of open) socket.destroy()
  silent.close()
})
