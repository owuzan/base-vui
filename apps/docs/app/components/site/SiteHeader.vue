<script setup lang="ts">
import { PhGithubLogo } from '@phosphor-icons/vue'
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
