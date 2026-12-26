import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * Configuration Vite du SPA Mon Hôtel.
 *
 * Le SPA n'appelle jamais l'API en direct : en développement, il passe par le
 * proxy Vite (`/api` et `/sanctum`) vers le backend Laravel, ce qui conserve le
 * cookie de session Sanctum sur une seule origine (décision DEC-005).
 * Les styles sont générés par Tailwind CSS 4 via son plugin Vite officiel
 * (décision DEC-010).
 */
const apiTarget = process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:8000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/sanctum': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
  },
})
