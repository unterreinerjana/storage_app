import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  base: '/storage_app/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'generateSW',
      // Supabase-Aufrufe bleiben bewusst ungecacht: anderer Origin, wird vom
      // generierten Service Worker ohnehin nicht abgefangen (siehe CLAUDE.md).
      manifest: {
        name: 'Lager- und Kartonverwaltung',
        short_name: 'Lager & Kartons',
        description:
          'Private Verwaltung von Lagerorten und Kartons mit QR-Codes.',
        lang: 'de',
        theme_color: '#8a5a3b',
        background_color: '#8a5a3b',
        display: 'standalone',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
