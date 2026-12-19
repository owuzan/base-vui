<script setup lang="ts">
import { usePageSeo, useSiteUrl } from '~/composables/usePageSeo'
import { site } from '~/site'
import { componentNav, slugify, type ComponentGroup } from '~/utils/navigation'

const groupOrder: ComponentGroup[] = [
  'Forms and inputs',
  'Overlays and feedback',
  'Menus and navigation',
  'Display and layout',
]
const groups = groupOrder.map((title) => ({
  title,
  id: slugify(title),
  items: componentNav.filter((page) => page.group === title && page.to),
}))
const url = useSiteUrl()
const count = componentNav.filter((page) => page.to).length

const description = `All ${count} headless Vue 3 components in ${site.name}, grouped by what they do. Each one is unstyled, accessible and renders on the server.`

usePageSeo({
  title: 'Headless Vue 3 components',
  description: `Browse all ${count} headless, accessible Vue 3 components in ${site.name}: forms, dialogs, menus, popovers, toasts and more, with examples and API references.`,
  breadcrumbs: [
    { name: 'Home', path: '/' },
    { name: 'Components', path: '/components' },
  ],
  schema: [
    {
      '@type': 'CollectionPage',
      name: 'Headless Vue 3 components',
      description,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: count,
        itemListElement: groups
          .flatMap((group) => group.items)
          .map((page, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: page.label,
            url: url(page.to),
          })),
      },
    },
  ],
})

const toc = groups.map((group) => ({ id: group.id, label: group.title }))
</script>

<template>
  <DocPage title="Components" :description="description" :toc="toc">
    <section v-for="group in groups" :key="group.id">
      <DocHeading :id="group.id">{{ group.title }}</DocHeading>
      <ul class="component-index">
        <li v-for="page in group.items" :key="page.label">
          <NuxtLink :to="page.to" class="component-index-link">
            <span class="component-index-name">{{ page.label }}</span>
            <span class="component-index-description">{{ page.description }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </DocPage>
</template>
