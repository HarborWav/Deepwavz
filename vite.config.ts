import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// 🌊 DeepWavz Vite Configuration — Restored Alias Protocol
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
