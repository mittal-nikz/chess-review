import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Chess Review',
        short_name: 'Chess Review',
        description: 'Stockfish-powered move-by-move review for your chess.com games',
        theme_color: '#1b1a17',
        background_color: '#1b1a17',
        display: 'standalone',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The Stockfish WASM engine is ~99MB - raise the precache limit so the
        // service worker still caches it (default cap is a couple of MB).
        globPatterns: ['**/*.{js,css,html,svg,png,ico,wasm}'],
        maximumFileSizeToCacheInBytes: 150 * 1024 * 1024,
      },
    }),
  ],
  server: {
    host: true,
  },
  preview: {
    host: true,
  },
})
