import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
// `--mode native` builds the files bundled into the Android app, which needs
// no service worker.
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode !== 'native' && VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Chess Review',
        short_name: 'Chess Review',
        description: 'Stockfish-powered move-by-move review for your chess.com games',
        theme_color: '#111316',
        background_color: '#111316',
        display: 'standalone',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // .wasm isn't in Workbox's default glob list - add it so the
        // Stockfish engine file gets precached too.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,wasm}'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },
    }),
  ],
  server: {
    host: true,
  },
  preview: {
    host: true,
  },
}))
