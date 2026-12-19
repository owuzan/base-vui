import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { createServer, type ViteDevServer } from 'vite'
import type { SSRResult } from './entry-server'

const root = fileURLToPath(new URL('../..', import.meta.url))
// Vitest may evaluate its config more than once; keep one server per process.
const store = globalThis as { __vueBaseSSRServer?: Promise<ViteDevServer> }

function getServer() {
  store.__vueBaseSSRServer ??= createServer({
    configFile: false,
    root,
    logLevel: 'error',
    appType: 'custom',
    plugins: [vue()],
    resolve: { alias: { 'base-vui-core': `${root}/src/index.ts` } },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  })
  return store.__vueBaseSSRServer
}

/** Server-renders a fixture in Node with a real SSR build of the components. */
export async function ssrRenderFixture(name: string): Promise<SSRResult> {
  const vite = await getServer()
  const entry = (await vite.ssrLoadModule('/tests/ssr/entry-server.ts')) as {
    renderFixture: (name: string) => Promise<SSRResult>
  }
  return entry.renderFixture(name)
}

export async function closeSSRServer() {
  const vite = await store.__vueBaseSSRServer
  store.__vueBaseSSRServer = undefined
  await vite?.close()
}
