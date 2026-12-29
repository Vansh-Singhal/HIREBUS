import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // The backend reads PORT from the .env in the repo root, so the proxy follows it.
  const { PORT = '3000' } = loadEnv(mode, path.resolve(import.meta.dirname, '..'), 'PORT')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: { '/api': `http://localhost:${PORT}` },
    },
  }
})
