import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { install } from './server';
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'demo-api',
      configureServer: install,
      configurePreviewServer: install,
    },
  ],
});
