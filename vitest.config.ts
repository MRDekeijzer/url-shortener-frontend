import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const filePath = fileURLToPath(import.meta.url)
const rootDir = dirname(filePath)

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/unit/**/*.{test,spec}.{ts,tsx}'],
    exclude: [
      'node_modules/**',
      'dist/**',
      'tests/e2e/**',
      '.next/**',
      '.nuxt/**',
      '**/cypress/**',
    ],
    coverage: {
      reporter: ['text', 'lcov'],
    },
    alias: {
      '@': resolve(rootDir, 'src'),
    },
  },
})
