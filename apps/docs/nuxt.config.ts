import { readdirSync } from 'node:fs'
import { site } from './app/site'
import { themeScript } from './app/utils/theme'
import { componentApiPlugin } from './api/plugin'
import { highlightPlugin } from './highlight'

// Demo styles of each page, `app/assets/css/components/<slug>.css`, load after the shared skins.
const componentStyles = readdirSync(new URL('app/assets/css/components', import.meta.url))
  .filter((file) => file.endsWith('.css'))
  .sort()
  .map((file) => `~/assets/css/components/${file}`)

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  devServer: { port: 6200 },
  components: [{ path: '~/components', pathPrefix: false }],
  css: [
    '@fontsource-variable/inter',
    '@fontsource-variable/jetbrains-mono',
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
    '~/assets/css/ui.css',
    ...componentStyles,
    '~/assets/css/docs.css',
  ],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: site.name,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light dark' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      script: [{ innerHTML: themeScript, tagPosition: 'head' }],
    },
  },
  vite: { plugins: [highlightPlugin(), componentApiPlugin()] },
  typescript: {
    nodeTsConfig: { include: ['../api/**/*.ts', '../highlight.ts', '../e2e/**/*.ts'] },
  },
  nitro: {
    preset: 'static',
    // `nuxt generate` prerenders every page reachable from these routes into `.output/public`,
    // a static site Cloudflare Pages serves for free.
    prerender: { crawlLinks: true, routes: ['/', '/harness'], failOnError: true },
  },
})
