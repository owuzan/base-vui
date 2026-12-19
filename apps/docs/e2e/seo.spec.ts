import { expect, test } from '@playwright/test'
import { site } from '../app/site'
import { docPages } from './pages'

const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || site.url).replace(/\/+$/, '')
const pages = ['/', ...docPages]

// Checks the prerendered HTML as crawlers get it, before any script runs.
test.use({ javaScriptEnabled: false })

test.describe('search engine metadata', () => {
  test('every page has a unique title, a description, a canonical URL and social tags', async ({
    page,
  }) => {
    // One test visits every page, so it gets the extended timeout.
    test.slow()
    const titles = new Set<string>()
    const descriptions = new Set<string>()
    for (const path of pages) {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      const head = await page.evaluate(() => {
        const content = (selector: string) =>
          document.head.querySelector(selector)?.getAttribute('content') ?? null
        return {
          lang: document.documentElement.lang,
          title: document.title,
          description: content('meta[name="description"]'),
          robots: content('meta[name="robots"]'),
          canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'),
          ogTitle: content('meta[property="og:title"]'),
          ogUrl: content('meta[property="og:url"]'),
          ogImage: content('meta[property="og:image"]'),
          twitterCard: content('meta[name="twitter:card"]'),
          h1: [...document.querySelectorAll('h1')].map((h) => h.textContent?.trim()),
          jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
            (s) => s.textContent ?? '',
          ),
        }
      })
      const url = `${siteUrl}${path}`
      expect.soft(head.lang, path).toBe('en')
      expect.soft(head.title.length, `${path} title "${head.title}"`).toBeGreaterThan(10)
      expect.soft(head.title.length, `${path} title "${head.title}"`).toBeLessThanOrEqual(70)
      expect.soft(titles.has(head.title), `${path} title is unique`).toBe(false)
      titles.add(head.title)
      expect.soft(head.description?.length ?? 0, `${path} description`).toBeGreaterThanOrEqual(70)
      expect.soft(head.description?.length ?? 0, `${path} description`).toBeLessThanOrEqual(160)
      expect.soft(descriptions.has(head.description!), `${path} description is unique`).toBe(false)
      descriptions.add(head.description!)
      expect.soft(head.robots ?? '', path).not.toContain('noindex')
      expect.soft(head.canonical, path).toBe(url)
      expect.soft(head.ogUrl, path).toBe(url)
      expect.soft(head.ogTitle, path).toBe(head.title)
      expect.soft(head.ogImage, path).toBe(`${siteUrl}/og.png`)
      expect.soft(head.twitterCard, path).toBe('summary_large_image')
      expect.soft(head.h1, `${path} has one h1`).toHaveLength(1)
      expect.soft(head.jsonLd, `${path} JSON-LD`).toHaveLength(1)
      for (const json of head.jsonLd) {
        const data = JSON.parse(json)
        expect.soft(data['@context'], path).toBe('https://schema.org')
        const types = data['@graph'].map((node: { '@type': string }) => node['@type'])
        if (path !== '/') expect.soft(types, path).toContain('BreadcrumbList')
      }
    }
  })

  test('images have alt text and links have a name', async ({ page }) => {
    test.slow()
    for (const path of pages) {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      const problems = await page.evaluate(() => [
        ...[...document.querySelectorAll('img:not([alt])')].map((img) => `img ${img.outerHTML}`),
        ...[...document.querySelectorAll('a[href]')]
          .filter((a) => !a.textContent?.trim() && !a.getAttribute('aria-label'))
          .map((a) => `link ${a.getAttribute('href')}`),
      ])
      expect.soft(problems, path).toEqual([])
    }
  })

  test('the landing page describes the site and the library', async ({ request }) => {
    const html = await (await request.get('/')).text()
    const json = html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)![1]!
    const types = JSON.parse(json)['@graph'].map((node: { '@type': string }) => node['@type'])
    expect(types).toEqual(expect.arrayContaining(['WebSite', 'SoftwareSourceCode']))
  })

  test('sitemap lists every page and robots.txt points to it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text()
    const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
    expect(urls.sort()).toEqual(pages.map((path) => `${siteUrl}${path}`).sort())
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toContain(`Sitemap: ${siteUrl}/sitemap.xml`)
  })

  test('test harness pages are not indexed', async ({ page }) => {
    await page.goto('/harness/forms')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  })

  test('unknown pages return 404 with a real page', async ({ page }) => {
    const response = await page.goto('/components/does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Browse components' })).toHaveAttribute(
      'href',
      '/components',
    )
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  })
})
