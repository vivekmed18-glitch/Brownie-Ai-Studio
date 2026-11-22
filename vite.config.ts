import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 3000,
    host: '0.0.0.0',
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0'
    }
  },
  build: {
    sourcemap: false, // Strictly remove production source maps as requested
    minify: 'esbuild',
    target: 'esnext',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@huggingface/transformers') || id.includes('onnxruntime')) {
              return 'vendor-transformers';
            }
            return 'vendor';
          }
        }
      }
    }
  }
});
