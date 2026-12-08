import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  server: {
    port: 5173,
    proxy: {
      '/products': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
