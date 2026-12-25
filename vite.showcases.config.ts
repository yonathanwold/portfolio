import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'showcases',
  plugins: [react()],
  optimizeDeps: {
    exclude: ['maplibre-gl'],
  },
  worker: {
    format: 'es',
  },
  server: {
    port: 5174,
    host: '127.0.0.1',
    strictPort: true,
  },
  build: {
    outDir: '../dist-showcases',
    emptyOutDir: true,
  },
});
