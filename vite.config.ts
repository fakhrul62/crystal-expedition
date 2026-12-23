import { defineConfig } from 'vite';

export default defineConfig({
  build: { chunkSizeWarningLimit: 2500 },
  server: { port: 5173, strictPort: false },
});
