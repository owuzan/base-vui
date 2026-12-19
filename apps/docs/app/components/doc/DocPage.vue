<script setup lang="ts">
import type { TocItem } from './DocToc.vue'

defineProps<{ title: string; description: string; toc: TocItem[] }>()
</script>

<template>
  <article class="doc" data-pagefind-body>
    <header class="doc-header">
      <div class="doc-header-inner">
        <div class="doc-title-row">
          <h1 class="doc-title">{{ title }}</h1>
          <div v-if="$slots.links" class="doc-links"><slot name="links" /></div>
        </div>
        <p class="doc-description">{{ description }}</p>
      </div>
    </header>
    <div class="doc-body">
      <div class="doc-content">
        <slot />
      </div>
      <aside class="doc-aside" data-pagefind-ignore>
        <DocToc :items="toc" />
      </aside>
    </div>
  </article>
</template>
