import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // 画面から /api へ送った要求を、Spring Boot（8080番）へ転送する
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
});
