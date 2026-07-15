import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react({
      include: '**/*.{jsx,js}',
    }),
    tailwindcss(),
  ],
  server: {
      allowedHosts: ['.ngrok-free.app'],
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000', // Laravel default port
        changeOrigin: true,
        secure: false,     //هذا الحقل كان معلقاً سابقاً 
      }
    }
  }
})