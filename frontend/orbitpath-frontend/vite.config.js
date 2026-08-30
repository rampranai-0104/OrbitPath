import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true,
        type: 'module',
        navigateFallback: '/index.html'
      },
      includeAssets: ['favicon.ico', 'favicon.svg', 'logo.png', 'robots.txt'],
      manifest: {
        name: 'OrbitPath - Educational & Career Readiness Platform',
        short_name: 'OrbitPath',
        description: 'Offline-first educational coordinator and student management portal',
        theme_color: '#4f46e5',
        background_color: '#f8fafc',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/favicon.svg',
            sizes: '192x192 512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        // Cache application shell and static bundles for offline bootstrap
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globStrict: false,
        // Explicitly NEVER cache API responses in CacheStorage (API data belongs strictly in IndexedDB)
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//]
      }
    })
  ]
});
