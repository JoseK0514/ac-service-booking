import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { bookingApi } from './server/dev.ts'

// "demo" builds one HTML file with example data, so it can be opened or shared without a server.
export default defineConfig(({ mode }) =>
  mode === 'demo'
    ? { plugins: [react(), tailwindcss(), viteSingleFile()], build: { outDir: 'dist-demo' } }
    : { plugins: [react(), tailwindcss(), bookingApi()] },
)
