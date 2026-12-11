import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Content-Security-Policy for built pages only: the dev server needs inline scripts for hot reload.
// Inline styles stay allowed because React sets style attributes; scripts may only come from this site.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self' ws: wss:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const contentSecurityPolicy = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
}

// The dev server forwards API and SignalR calls to the back end, so the browser never makes a cross-origin request.
// EDAS_API_URL points it at another back end (the e2e tests use their own on port 5081).
const apiUrl = process.env.EDAS_API_URL ?? 'http://localhost:5080'

export default defineConfig({
  plugins: [react(), contentSecurityPolicy],
  // '@/...' means 'src/...', so imports do not depend on how deep a file sits (see jsconfig.json for the editor).
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (/recharts|d3-|victory|lodash/.test(id)) return 'charts'
          return /signalr/.test(id) ? 'realtime' : 'vendor'
        },
      },
      // @microsoft/signalr ships a misplaced /*#__PURE__*/ comment; Rollup drops it harmlessly.
      onwarn(warning, warn) {
        if (warning.code === 'INVALID_ANNOTATION' && warning.id?.includes('@microsoft/signalr')) return
        warn(warning)
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': apiUrl,
      '/hubs': { target: apiUrl, ws: true },
    },
  },
})
