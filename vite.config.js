import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), VitePWA({ registerType: 'autoUpdate', manifest: { name: 'Mayorica Travel', short_name: 'Mayorica', description: 'نظام إدارة رحلات العمرة والحج', theme_color: '#0A192F', background_color: '#0A192F', display: 'standalone', lang: 'ar', dir: 'rtl', icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] } })],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/api': { target: 'http://localhost:5000', changeOrigin: true },
        '/uploads': { target: 'http://localhost:5000', changeOrigin: true },
      },
    },
  };
});
