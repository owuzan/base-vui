import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // The full build includes the template compiler so tests can use inline `template` strings.
    alias: [{ find: /^vue$/, replacement: 'vue/dist/vue.esm-bundler.js' }],
  },
  optimizeDeps: {
    include: [
      'vue/dist/vue.esm-bundler.js',
      '@floating-ui/vue',
      '@floating-ui/dom',
      'vitest-browser-vue',
      'vitest-browser-vue/pure',
    ],
  },
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    exclude: [...configDefaults.exclude, 'e2e/**'],
    setupFiles: ['tests/setup.ts'],
    // In browser mode this is the port of the browser test server.
    api: { port: Number(process.env.VITEST_PORT ?? 63415), strictPort: true },
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
      screenshotFailures: false,
    },
  },
})
