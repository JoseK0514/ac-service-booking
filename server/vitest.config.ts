import { defineConfig } from 'vitest/config'

export default defineConfig({ test: { include: ['server/*.check.ts'], globalSetup: 'server/test-db.ts' } })
