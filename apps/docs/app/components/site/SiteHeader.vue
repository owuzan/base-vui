<script setup lang="ts">
import { useRoute } from '#imports'
import { PhGithubLogo } from '@phosphor-icons/vue'
import { site } from '~/site'
import { primaryNav } from '~/utils/primary-nav'

const route = useRoute()
</script>

<template>
  <header class="site-header">
    <div class="site-header-start">
      <MobileNav />
      <Wordmark />
      <span class="badge site-header-version">preview</span>
      <nav class="site-header-nav" aria-label="Primary">
        <NuxtLink
          v-for="link in primaryNav"
          :key="link.to"
          :to="link.to"
          class="site-header-link"
          :data-active="link.match(route.path) ? '' : undefined"
          :aria-current="route.path === link.to ? 'page' : undefined"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>
    </div>
    <div class="site-header-end">
      <SearchDialog />
      <a
        :href="site.github"
        class="button"
        data-variant="ghost"
        data-shape="square"
        aria-label="GitHub repository"
        target="_blank"
        rel="noopener noreferrer"
      >
        <PhGithubLogo :size="18" />
      </a>
      <ThemeToggle />
    </div>
  </header>
</template>
