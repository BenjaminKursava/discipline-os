import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Proxy API calls to the Laravel backend during development.
      // Backend is served by Laravel Herd at http://discipline-api.test.
      // Avoids CORS headaches; the frontend talks to "/api/..." same-origin.
      '/api': {
        target: 'http://discipline-api.test',
        changeOrigin: true,
      },
    },
  },
})
