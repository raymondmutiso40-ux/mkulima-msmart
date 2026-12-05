import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Generated copy of packages/shared/src (see scripts/sync-shared.mjs), so the
      // frontend builds on its own without the pnpm workspace.
      '@droneverse/shared': fileURLToPath(new URL('./src/vendor/shared/index.ts', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3001', rewrite: (p) => p.replace(/^\/api/, '') },
      '/ws': { target: 'ws://localhost:3001', ws: true },
      '/analysis': { target: 'http://localhost:8000', changeOrigin: true, rewrite: (p) => p.replace(/^\/analysis/, '') },
    },
  },
});
