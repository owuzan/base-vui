<script setup lang="ts">
import { site } from '~/site'
import { componentNav, guideNav, utilityNav, type NavItem } from '~/utils/navigation'

defineProps<{ withLinks?: boolean }>()

const popular = ['Dialog', 'Select', 'Combobox', 'Menu', 'Popover', 'Tabs', 'Tooltip', 'Toast']
const linked = (items: NavItem[]) => items.filter((item) => item.to)

const columns = [
  { title: 'Guides', items: linked(guideNav) },
  {
    title: 'Components',
    items: [
      { label: 'All components', to: '/components' },
      ...linked(componentNav.filter((item) => popular.includes(item.label))),
    ],
  },
  { title: 'Utilities', items: linked(utilityNav) },
]
</script>

<template>
  <footer class="site-footer">
    <nav v-if="withLinks" class="site-footer-nav" aria-label="Documentation">
      <div v-for="column in columns" :key="column.title" class="site-footer-column">
        <p class="site-footer-heading">{{ column.title }}</p>
        <ul>
          <li v-for="item in column.items" :key="item.to">
            <NuxtLink :to="item.to">{{ item.label }}</NuxtLink>
          </li>
        </ul>
      </div>
    </nav>
    <p>
      {{ site.name }} is an unofficial, MIT licensed Vue port of
      <a href="https://base-ui.com" target="_blank" rel="noopener noreferrer">Base UI</a>. It is not
      affiliated with or endorsed by MUI or the Base UI team.
    </p>
    <p>
      This site's visual design is adapted from
      <a href="https://github.com/cloudflare/kumo" target="_blank" rel="noopener noreferrer"
        >Kumo</a
      >
      by Cloudflare (MIT), and is not affiliated with Cloudflare.
    </p>
  </footer>
</template>
