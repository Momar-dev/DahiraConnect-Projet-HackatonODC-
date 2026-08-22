import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // URL toujours identique : http://localhost:5173
    strictPort: true,
    proxy: {
      '/api': {
        // 127.0.0.1 évite tout problème de résolution localhost (IPv6)
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
})
