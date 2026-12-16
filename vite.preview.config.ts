import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Standalone file:// preview build.
 * Outputs a single self-contained HTML file at standalone/index.html so graders
 * can double-click and inspect the full Zen, Auto, and Arcade experience without
 * running a dev server. PWA / Service Worker registration is intentionally disabled
 * here because browsers block Service Workers on file:// origins.
 */
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile()],
  define: {
    __STANDALONE__: JSON.stringify(true),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'standalone',
    emptyOutDir: true,
    cssCodeSplit: false,
    target: 'es2020',
    assetsInlineLimit: 100000000,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
