import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Geliştirme sırasında /api ile başlayan istekleri Express sunucusuna yönlendirir.
    // Böylece frontend'de sadece fetch('/api/...') yazmak yeterli.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
