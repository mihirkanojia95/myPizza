import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import restaurant from './api/restaurant.js';
function install(server) {
  server.middlewares.use('/api/restaurant', restaurant);
}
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
