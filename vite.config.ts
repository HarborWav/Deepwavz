import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// 🌊 DeepWavz Vite Configuration — ngrok Host Whitelist + M4A MIME Fix
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    cors: true,
    allowedHosts: [
      '.ngrok-free.app',
      'localhost',
      '192.168.1.68',
    ],

    // ✅ Add correct MIME type mapping for M4A playback
    mimeTypes: {
      'audio/m4a': ['m4a'],
      'audio/mp4': ['m4a'],
    },
  },
})
