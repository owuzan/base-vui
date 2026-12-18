<script setup lang="ts">
import { PhGithubLogo, PhMagnifyingGlass } from '@phosphor-icons/vue'
import { site } from '~/site'

defineProps<{ withNav?: boolean }>()
</script>

<template>
  <header class="site-header">
    <div class="site-header-start">
      <MobileNav v-if="withNav" />
      <Wordmark />
      <span class="badge site-header-version">preview</span>
    </div>
    <div class="site-header-end">
      <button type="button" class="site-search" aria-label="Search documentation" disabled>
        <PhMagnifyingGlass :size="16" />
        <span class="site-search-label">Search docs</span>
        <kbd class="kbd">⌘K</kbd>
      </button>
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
