import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const phpProxy = { '/api/': 'http://127.0.0.1:5174', '^/admin(?:/|$|\\?)': 'http://127.0.0.1:5174' };

export default defineConfig({
  plugins: [react()],
  // Deploy the contents of dist at the domain's document root.
  base: '/',
  build: {
    target: 'es2020',
    sourcemap: false,
  },
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/serverbyte-admin-access.txt', '**/.progrow-admin-*/**', '**/*.php'] },
    proxy: phpProxy,
    host: true, // listen on all addresses (0.0.0.0, localhost, 127.0.0.1)
    port: 5173,
    strictPort: true,
  },
  preview: {
    proxy: phpProxy,
    host: true,
    port: 5173,
    strictPort: true,
  }
});
