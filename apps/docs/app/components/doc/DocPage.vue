<script setup lang="ts">
import { useDocPage } from '~/composables/usePageSeo'
import type { TocItem } from './DocToc.vue'

const props = defineProps<{ toc: TocItem[]; title?: string; description?: string }>()

// Pages listed in `utils/navigation.ts` take their title, description and head tags from there.
// Other pages pass `title` and `description` and call `usePageSeo` themselves.
const page = props.title
  ? { label: props.title, description: props.description ?? '' }
  : useDocPage()
</script>

<template>
  <article class="doc" data-pagefind-body>
    <header class="doc-header">
      <div class="doc-header-inner">
        <div class="doc-title-row">
          <h1 class="doc-title">{{ page.label }}</h1>
          <div v-if="$slots.links" class="doc-links"><slot name="links" /></div>
        </div>
        <p class="doc-description">{{ page.description }}</p>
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
