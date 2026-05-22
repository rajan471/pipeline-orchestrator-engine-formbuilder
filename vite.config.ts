import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5174,
    // Bound to 0.0.0.0 for LAN / Tailscale access; disable Vite's strict
    // host check so requests hitting the dev server via a non-localhost
    // hostname don't get blocked.
    allowedHosts: true,
    proxy: {
      '/engine': { target: 'http://localhost:3030', rewrite: (p: string) => p.replace(/^\/engine/, '') },
      '/openapi.json': 'http://localhost:3030',
    },
  },
});
