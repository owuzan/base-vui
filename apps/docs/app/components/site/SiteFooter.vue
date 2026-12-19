<script setup lang="ts">
import { PhGithubLogo, PhPackage } from '@phosphor-icons/vue'
import { site } from '~/site'
import { componentNav, navigation, type NavItem } from '~/utils/navigation'

interface FooterLink {
  label: string
  to: string
  external?: boolean
}

const popular = ['Dialog', 'Select', 'Combobox', 'Menu', 'Popover', 'Tabs', 'Tooltip', 'Toast']
const linked = (items: NavItem[]): FooterLink[] =>
  items.flatMap((item) => (item.to ? [{ label: item.label, to: item.to }] : []))

const componentLinks: FooterLink[] = [
  { label: 'All components', to: '/components' },
  ...linked(componentNav.filter((item) => popular.includes(item.label))),
]
const inComponents = new Set(componentLinks.map((link) => link.to))

const docColumns = navigation.map((section) => ({
  title: section.title,
  links:
    section.title === 'Components'
      ? componentLinks
      : linked(section.items).filter((link) => !inComponents.has(link.to)),
}))

const project: FooterLink[] = [
  { label: 'GitHub', to: site.github, external: true },
  { label: 'Issues', to: site.issues, external: true },
  { label: 'Releases', to: site.releases, external: true },
  { label: 'npm', to: site.npm, external: true },
  { label: 'Base UI', to: site.baseUi, external: true },
  { label: 'MIT license', to: site.license, external: true },
]

const columns = [
  ...docColumns.filter((column) => column.links.length),
  { title: 'Project', links: project },
]
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer-main">
      <div class="site-footer-brand">
        <Wordmark />
        <p>{{ site.description }}</p>
        <div class="site-footer-social">
          <a
            :href="site.github"
            class="button"
            data-variant="ghost"
            data-shape="square"
            data-size="sm"
            aria-label="GitHub repository"
            target="_blank"
            rel="noopener noreferrer"
          >
            <PhGithubLogo :size="18" />
          </a>
          <a
            :href="site.npm"
            class="button"
            data-variant="ghost"
            data-shape="square"
            data-size="sm"
            aria-label="npm package"
            target="_blank"
            rel="noopener noreferrer"
          >
            <PhPackage :size="18" />
          </a>
        </div>
      </div>
      <nav class="site-footer-nav" aria-label="Footer">
        <div v-for="column in columns" :key="column.title" class="site-footer-column">
          <p class="site-footer-heading">{{ column.title }}</p>
          <ul>
            <li v-for="link in column.links" :key="link.to">
              <a v-if="link.external" :href="link.to" target="_blank" rel="noopener noreferrer">{{
                link.label
              }}</a>
              <NuxtLink v-else :to="link.to">{{ link.label }}</NuxtLink>
            </li>
          </ul>
        </div>
      </nav>
    </div>
    <div class="site-footer-legal">
      <p>
        Unofficial Vue port of
        <a :href="site.baseUi" target="_blank" rel="noopener noreferrer">Base UI</a>; positioning by
        <a :href="site.floatingUi" target="_blank" rel="noopener noreferrer">Floating UI</a>. MIT
        licensed, not affiliated with or endorsed by MUI or the Base UI team.
      </p>
      <p>
        Visual design adapted from
        <a href="https://github.com/cloudflare/kumo" target="_blank" rel="noopener noreferrer"
          >Kumo</a
        >
        by Cloudflare (MIT), not affiliated with Cloudflare.
      </p>
    </div>
  </footer>
</template>
