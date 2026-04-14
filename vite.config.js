import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3006,
    proxy: {
      '/api': {
        target: 'https://back-office-dev.nambaone.app',
        changeOrigin: true,
      },
      '/application/o/token/': {
        target: 'https://auth-dev.nambagroup.net' ,
        changeOrigin: true,
      },
    },
  },
});
