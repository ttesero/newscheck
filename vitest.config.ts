import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

/**
 * Test setup (Assignment 3): jsdom + Testing Library, and the SAME mock API
 * handlers as in the browser, running in Node through msw/node.
 */
export default defineConfig((env) =>
  mergeConfig(viteConfig(env), {
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: ['src/test/setup.ts'],
      // Node's fetch needs absolute URLs, so the API base is absolute in tests
      env: { VITE_API_URL: 'http://localhost/api' },
      testTimeout: 15000,
    },
  }),
)
