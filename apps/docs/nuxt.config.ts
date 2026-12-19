import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { site } from './app/site'
import { themeScript } from './app/utils/theme'
import { componentApiPlugin } from './api/plugin'
import { highlightPlugin } from './highlight'
import { writeLlmsFiles } from './llms'
import { parityPlugin } from './parity'
import { parityNotesPlugin } from './parity-notes'

// Demo styles of each page, `app/assets/css/components/<slug>.css`, load after the shared skins.
const componentStyles = readdirSync(new URL('app/assets/css/components', import.meta.url))
  .filter((file) => file.endsWith('.css'))
  .sort()
  .map((file) => `~/assets/css/components/${file}`)

// Every absolute URL (canonical, og:url, og:image, sitemap) is built from this origin.
const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || site.url).replace(/\/+$/, '')

// Test fixtures and error pages stay out of the sitemap.
const isIndexable = (route: string) => !/^\/(harness(\/|$)|200\.html$|404\.html$)/.test(route)

const sitemap = (routes: string[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...routes.map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')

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
    '~/assets/css/pages.css',
    '~/assets/css/doc-page.css',
  ],
  runtimeConfig: { public: { siteUrl } },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: site.name,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#fbfbfb' },
        { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#030303' },
        { property: 'og:site_name', content: site.name },
        { property: 'og:locale', content: 'en_US' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
      script: [{ innerHTML: themeScript, tagPosition: 'head' }],
    },
  },
  experimental: { prerenderErrorPages: true },
  hooks: {
    // Writes sitemap.xml and robots.txt from the pages that were actually prerendered, and the
    // Markdown copies of the doc pages with llms.txt (see llms.ts).
    'nitro:init'(nitro) {
      const routes = new Map<string, string>()
      nitro.hooks.hook('prerender:route', (route) => {
        if (!route.error && route.fileName?.endsWith('.html') && isIndexable(route.route)) {
          routes.set(route.route, route.fileName)
        }
      })
      nitro.hooks.hook('prerender:done', async () => {
        const dir = nitro.options.output.publicDir
        writeFileSync(join(dir, 'sitemap.xml'), sitemap([...routes.keys()].sort()))
        writeFileSync(
          join(dir, 'robots.txt'),
          `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
        )
        await writeLlmsFiles(dir, routes, siteUrl)
      })
    },
  },
  vite: { plugins: [highlightPlugin(), componentApiPlugin(), parityPlugin(), parityNotesPlugin()] },
  typescript: {
    nodeTsConfig: {
      include: [
        '../api/**/*.ts',
        '../highlight.ts',
        '../parity.ts',
        '../parity-notes.ts',
        '../markdown.ts',
        '../llms.ts',
        '../e2e/**/*.ts',
      ],
    },
  },
  nitro: {
    preset: 'static',
    // `nuxt generate` prerenders every page reachable from these routes into `.output/public`,
    // a static site Cloudflare Pages serves for free.
    // `autoSubfolderIndex: false` writes `components/select.html`, which Cloudflare Pages serves at
    // `/components/select` without the trailing-slash redirect `components/select/index.html` gets.
    prerender: {
      crawlLinks: true,
      routes: ['/', '/harness'],
      failOnError: true,
      autoSubfolderIndex: false,
    },
  },
})
