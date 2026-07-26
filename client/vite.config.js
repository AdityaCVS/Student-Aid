import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // Tailwind CSS via the official Vite plugin (v4 style)
  ],
  server: {
    // Proxy /api calls to our Express backend during development
    // This avoids CORS issues when running frontend on :5173 and backend on :5000
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
