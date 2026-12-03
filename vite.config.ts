import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { handleMailerRequest } from './server/mailer.mjs'

function mailerApiPlugin(): Plugin {
  return {
    name: 'sim-skripsi-mailer-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url || '';
        if (
          url.startsWith('/api/health') ||
          url.startsWith('/api/email-config') ||
          url.startsWith('/api/test-email-config') ||
          url.startsWith('/api/send-reset-email') ||
          url.startsWith('/api/auth/google-config') ||
          url.startsWith('/api/auth/google-verify')
        ) {
          void handleMailerRequest(req, res);
          return;
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), mailerApiPlugin()],
  server: {
    port: 3000,
    open: true,
  },
})
