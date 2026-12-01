import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'TRACEBACK_');
  const target = process.env.TRACEBACK_API_TARGET || env.TRACEBACK_API_TARGET;
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: target ? { '/api': { target, changeOrigin: true } } : undefined,
    },
    test: { globals: true, environment: 'jsdom', setupFiles: './src/test/setup.ts' },
  };
});
