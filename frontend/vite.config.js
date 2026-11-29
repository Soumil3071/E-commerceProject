import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// API calls to /api are forwarded to the Spring Boot backend.
// Fixed port 3000 so ShopHub never swaps places with another Vite app on 5173.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
