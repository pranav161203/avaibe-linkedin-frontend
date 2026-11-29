import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const src = path.resolve(import.meta.dirname, './src')

// The app always talks to the real API (and database): in development through the proxy below
export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: [{ find: '@', replacement: src }],
      dedupe: ['react', 'react-dom'],
    },
    server: {
      allowedHosts: process.env.TUNNEL_HOSTS ? process.env.TUNNEL_HOSTS.split(',') : undefined,
      proxy: {
        '/api': process.env.API_TARGET ?? 'http://127.0.0.1:8000',
        '/admin': process.env.API_TARGET ?? 'http://127.0.0.1:8000',
        '/static': process.env.API_TARGET ?? 'http://127.0.0.1:8000',
      },
    },
  }
})
