import { defineConfig } from 'vitest/config'
import type {} from 'vite-react-ssg'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/openspec-gui/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
  ssgOptions: {
    script: 'defer',
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
