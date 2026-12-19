import { createError, useHead, useRoute, useRuntimeConfig, useSeoMeta } from '#imports'
import { site } from '~/site'
import { componentNav, findDocPage, type DocEntry } from '~/utils/navigation'

export interface Breadcrumb {
  name: string
  path: string
}

export interface PageSeo {
  /** Full `<title>`. `| base-vui` is appended unless it already names the site. */
  title: string
  description: string
  type?: 'website' | 'article'
  noindex?: boolean
  breadcrumbs?: Breadcrumb[]
  /** Extra schema.org nodes, added to the page's JSON-LD graph. */
  schema?: Record<string, unknown>[]
}

export const ogImage = {
  path: '/og.png',
  width: 1200,
  height: 630,
  alt: `${site.name}: headless, accessible Vue 3 components`,
}

export const fullTitle = (title: string) =>
  title.includes(site.name) ? title : `${title} | ${site.name}`

export function useSiteUrl() {
  const base = String(useRuntimeConfig().public.siteUrl || site.url).replace(/\/+$/, '')
  return (path = '/') => `${base}${path === '/' ? '/' : path.replace(/\/+$/, '')}`
}

/** Sets the title, description, canonical URL, social tags and JSON-LD of the current page. */
export function usePageSeo(seo: PageSeo) {
  const route = useRoute()
  const url = useSiteUrl()
  const canonical = url(route.path)
  const image = url(ogImage.path)
  const title = fullTitle(seo.title)

  useSeoMeta({
    title,
    description: seo.description,
    robots: seo.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    ogType: seo.type ?? 'article',
    ogTitle: title,
    ogDescription: seo.description,
    ogUrl: seo.noindex ? undefined : canonical,
    ogImage: image,
    ogImageType: 'image/png',
    ogImageWidth: ogImage.width,
    ogImageHeight: ogImage.height,
    ogImageAlt: ogImage.alt,
    twitterTitle: title,
    twitterDescription: seo.description,
    twitterImage: image,
    twitterImageAlt: ogImage.alt,
  })

  if (seo.noindex) return

  const graph: Record<string, unknown>[] = [...(seo.schema ?? [])]
  if (seo.breadcrumbs?.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: seo.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: url(crumb.path),
      })),
    })
  }

  useHead({
    link: [{ rel: 'canonical', href: canonical }],
    script: graph.length
      ? [
          {
            key: 'ld-json',
            type: 'application/ld+json',
            innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }),
          },
        ]
      : [],
  })
}

const sectionNames = {
  overview: 'Overview',
  components: 'Components',
  guides: 'Guides',
  utilities: 'Utilities',
}

function componentMetaDescription(page: DocEntry) {
  const endings = [
    ` Headless, accessible Vue 3 ${page.label} component with live examples and a full API reference.`,
    ` Headless, accessible Vue 3 ${page.label} with examples and API reference.`,
    ` Headless, accessible Vue 3 ${page.label} component.`,
  ]
  const ending = endings.find((text) => page.description.length + text.length <= 160) ?? ''
  return page.description + ending
}

/** SEO for a page listed in `utils/navigation.ts`. Returns its entry for the page header. */
export function useDocPage(): DocEntry {
  const route = useRoute()
  const page = findDocPage(route.path)
  if (!page) {
    throw createError({
      statusCode: 500,
      message: `${route.path} is missing from utils/navigation.ts`,
    })
  }
  const url = useSiteUrl()
  const isComponent = page.section === 'components'
  const title =
    page.seoTitle ?? (isComponent ? `${page.label}: headless Vue component` : page.label)
  const description = page.metaDescription ?? componentMetaDescription(page)
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    ...(isComponent ? [{ name: 'Components', path: '/components' }] : []),
    { name: page.label, path: route.path },
  ]

  usePageSeo({
    title,
    description,
    breadcrumbs,
    schema: [
      {
        '@type': 'TechArticle',
        '@id': `${url(route.path)}#article`,
        headline: isComponent ? `${page.label} component for Vue` : page.label,
        description,
        url: url(route.path),
        image: url(ogImage.path),
        inLanguage: 'en',
        articleSection: sectionNames[page.section],
        isPartOf: { '@id': `${url('/')}#website` },
        about: { '@id': `${url('/')}#software` },
      },
    ],
  })
  return page
}

/** SEO for the landing page: the site and the library itself in JSON-LD. */
export function useHomeSeo() {
  const url = useSiteUrl()
  usePageSeo({
    title: `Base UI for Vue: headless, accessible Vue 3 components | ${site.name}`,
    description: `${site.name} brings Base UI to Vue: ${componentNav.length} headless, accessible Vue 3 components with the same parts and API. Unstyled, typed and server-rendered for Nuxt.`,
    type: 'website',
    schema: [
      {
        '@type': 'WebSite',
        '@id': `${url('/')}#website`,
        url: url('/'),
        name: site.name,
        description: site.description,
        inLanguage: 'en',
      },
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${url('/')}#software`,
        name: site.name,
        description: site.description,
        url: url('/'),
        codeRepository: site.github,
        programmingLanguage: ['TypeScript', 'Vue'],
        runtimePlatform: 'Vue 3',
        license: 'https://opensource.org/licenses/MIT',
        isBasedOn: 'https://base-ui.com',
        sameAs: [site.github],
        keywords: 'vue, vue 3, nuxt, headless, unstyled, accessible, components, base ui, ssr',
      },
    ],
  })
}
