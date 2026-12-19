import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import { configDefaults, defineConfig } from 'vitest/config'
import { closeSSRServer, ssrRenderFixture } from './tests/ssr/server.ts'

const src = fileURLToPath(new URL('./src/index.ts', import.meta.url))

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'base-vui:ssr-server',
      configureVitest({ vitest }) {
        vitest.onClose(closeSSRServer)
      },
    },
  ],
  test: {
    projects: [
      {
        extends: true,
        resolve: {
          // The full build includes the template compiler so tests can use inline `template` strings.
          alias: [
            { find: /^vue$/, replacement: 'vue/dist/vue.esm-bundler.js' },
            { find: /^base-vui-core$/, replacement: src },
          ],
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
          name: 'unit',
          include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
          exclude: [...configDefaults.exclude, 'e2e/**', 'tests/ssr/**/*.node.test.ts'],
          setupFiles: ['tests/setup.ts'],
          // In browser mode this is the port of the browser test server.
          api: { port: Number(process.env.VITEST_PORT ?? 63415), strictPort: true },
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            screenshotFailures: false,
            commands: {
              ssrRender: (_context, name: string) => ssrRenderFixture(name),
            },
          },
        },
      },
      {
        extends: true,
        resolve: { alias: [{ find: /^base-vui-core$/, replacement: src }] },
        test: {
          name: 'ssr',
          environment: 'node',
          include: ['tests/ssr/**/*.node.test.ts'],
        },
      },
    ],
  },
})
