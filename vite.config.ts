import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const filePath = fileURLToPath(import.meta.url)
const rootDir = dirname(filePath)
const port = Number.parseInt(process.env.PORT ?? '5173', 10)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(rootDir, 'src'),
    },
  },
  server: {
    port,
    strictPort: false,
  },
  preview: {
    port,
    strictPort: false,
  },
  build: {
    target: ['es2022', 'safari16'],
  },
})
