import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// The build is one HTML file, so a preview can be opened or shared without a server.
export default defineConfig({ plugins: [react(), tailwindcss(), viteSingleFile()] })
