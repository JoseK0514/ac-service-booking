import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { bookingApi } from './server/dev.ts'

// Only the example preview says that its data is made up. It is one file, so it has no icon files.
const about = 'Working preview of a booking site for an air conditioning company, in Spanish and English. A customer picks a service, town and arrival window and sends a visit request. The owner view confirms requests, plans the week, tracks jobs and sets prices. The owner also makes invoices. All data is made up.'
const describe = { name: 'describe-demo', transformIndexHtml: (html: string) => ({ html: html.replace(/ *<link rel="(apple-touch-)?icon".*\n/g, ''), tags: [{ tag: 'meta', attrs: { name: 'claude:search', content: about }, injectTo: 'head' as const }] }) }

// "demo" builds one HTML file with example data, so it can be opened or shared without a server.
export default defineConfig(({ mode }) =>
  mode === 'demo'
    ? { plugins: [react(), tailwindcss(), viteSingleFile(), describe], build: { outDir: 'dist-demo' } }
    : { plugins: [react(), tailwindcss(), bookingApi()] },
)
