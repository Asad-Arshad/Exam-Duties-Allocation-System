import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The dev server forwards API and SignalR calls to the back end, so the browser never makes a cross-origin request.
export default defineConfig({
  plugins: [react()],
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
      '/api': 'http://localhost:5080',
      '/hubs': { target: 'http://localhost:5080', ws: true },
    },
  },
})
