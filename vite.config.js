import { defineConfig } from 'vite';

const backendPort = process.env.BACKEND_PORT || '3000';
const backendIp = process.env.BACKEND_IP || '127.0.0.1';

export default defineConfig({
  server: {
    host: true,          // bind to 0.0.0.0 so LAN devices can reach it
    strictPort: false,   // if chosen port is busy, pick another
    proxy: {
      '/api': {
        target: `http://${backendIp}:${backendPort}`,
        // Keep the browser's Host header: the server compares it with Origin
        // to turn away requests from other sites.
        changeOrigin: false,
      },
    },
  },
});
