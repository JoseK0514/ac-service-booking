import { execFileSync } from 'node:child_process'
import { chmodSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import type { TestProject } from 'vitest/node'

// Starts an empty Postgres in a temporary folder for the database checks, then removes it.

declare module 'vitest' {
  interface ProvidedContext { port: number }
}

function binaries() {
  const debian = '/usr/lib/postgresql'
  const folders = [...(existsSync(debian) ? readdirSync(debian).map((v) => join(debian, v, 'bin')) : []), ...(process.env.PATH ?? '').split(delimiter)]
  const found = folders.find((f) => existsSync(join(f, 'initdb')))
  if (!found) throw new Error('The database checks need Postgres 15 or later installed on this computer.')
  return found
}

const freePort = () =>
  new Promise<number>((resolve) => {
    const server = createServer().listen(0, '127.0.0.1', () => {
      const { port } = server.address() as { port: number }
      server.close(() => resolve(port))
    })
  })

export default async function setup(project: TestProject) {
  const bin = binaries()
  const folder = mkdtempSync(join(tmpdir(), 'booking-db-'))
  const port = await freePort()
  // Postgres refuses to run as root.
  const root = process.getuid?.() === 0
  const run = (name: string, ...args: string[]) =>
    root ? execFileSync('runuser', ['-u', 'postgres', '--', join(bin, name), ...args], { stdio: 'ignore', cwd: '/' }) : execFileSync(join(bin, name), args, { stdio: 'ignore' })
  if (root) chmodSync(folder, 0o777)
  const data = join(folder, 'data')
  run('initdb', '-D', data, '-U', 'postgres', '-A', 'trust', '--no-sync')
  run('pg_ctl', '-D', data, '-w', '-l', join(folder, 'log'), '-o', `-p ${port} -k ${folder} -c listen_addresses=127.0.0.1 -c fsync=off`, 'start')
  project.provide('port', port)
  return () => {
    run('pg_ctl', '-D', data, '-m', 'immediate', 'stop')
    rmSync(folder, { recursive: true, force: true })
  }
}
