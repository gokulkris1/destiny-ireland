import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icons/*.png'],
      manifest: {
        name: 'Destiny Ireland — Study in Ireland',
        short_name: 'DestinyIE',
        description: 'Find your Irish university course, check eligibility, get visa guidance, and connect with the student community.',
        theme_color: '#1B5E20',
        background_color: '#F0F4F8',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/app/home',
        scope: '/',
        lang: 'en',
        categories: ['education'],
        icons: [
          { src: '/icons/icon-72.png', sizes: '72x72', type: 'image/png' },
          { src: '/icons/icon-96.png', sizes: '96x96', type: 'image/png' },
          { src: '/icons/icon-128.png', sizes: '128x128', type: 'image/png' },
          { src: '/icons/icon-144.png', sizes: '144x144', type: 'image/png' },
          { src: '/icons/icon-152.png', sizes: '152x152', type: 'image/png' },
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-384.png', sizes: '384x384', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Find Courses', short_name: 'Explore', description: 'Browse Irish university courses', url: '/app/explore', icons: [{ src: '/icons/shortcut-explore.png', sizes: '96x96' }] },
          { name: 'Visa Guide', short_name: 'Visa', description: 'Ireland student visa information', url: '/app/visa', icons: [{ src: '/icons/shortcut-visa.png', sizes: '96x96' }] },
          { name: 'Book Consultation', short_name: 'Consult', description: 'Book a free consultation', url: '/app/consult', icons: [{ src: '/icons/shortcut-consult.png', sizes: '96x96' }] },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\/api\/v1\/universities/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'universities-cache',
              expiration: { maxEntries: 20, maxAgeSeconds: 24 * 60 * 60 },
            },
          },
          {
            urlPattern: /^https:\/\/.*\/api\/v1\/courses/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'courses-cache',
              expiration: { maxEntries: 100, maxAgeSeconds: 4 * 60 * 60 },
            },
          },
          {
            urlPattern: /^https:\/\/.*\/api\/v1\/content/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'content-cache',
              expiration: { maxEntries: 50, maxAgeSeconds: 7 * 24 * 60 * 60 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-cache' },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@destiny/shared': path.resolve(__dirname, '../../packages/shared/src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
