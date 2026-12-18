import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // `npm run build:analyze` -> dist/stats.html: interactive map of what is inside each bundle
    mode === 'analyze' && visualizer({ filename: 'dist/stats.html', template: 'treemap', gzipSize: true }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // `npm run build:profile` keeps React's <Profiler> timings in a production build
      ...(mode === 'profile' ? { 'react-dom/client': 'react-dom/profiling' } : {}),
    },
  },
}))
