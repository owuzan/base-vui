export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  devServer: { port: 6200 },
  app: {
    head: { htmlAttrs: { lang: 'en' }, title: 'vue-base' },
  },
  nitro: {
    // `nuxt generate` prerenders every page reachable from `/` into `.output/public`,
    // a static site Cloudflare Pages serves for free.
    prerender: { crawlLinks: true, routes: ['/'], failOnError: true },
  },
})
