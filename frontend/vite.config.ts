import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
  server: {
    // 画面は必ず 5173番で動かす。使われていたら、別の番号にせずエラーで止める
    port: 5173,
    strictPort: true,
    // 画面から /api へ送った要求を、Spring Boot（8080番）へ転送する
    proxy: {
      '/api': 'http://127.0.0.1:8080',
    },
  },
});
