<script setup lang="ts">
import { computed } from 'vue'
import { useDocPage } from '~/composables/usePageSeo'
import type { DocEntry } from '~/utils/navigation'
import type { TocItem } from './DocToc.vue'

const props = defineProps<{ toc: TocItem[]; title?: string; description?: string }>()

// Pages listed in `utils/navigation.ts` take their title, description and head tags from there.
// Other pages pass `title` and `description` and call `usePageSeo` themselves.
const page: Pick<DocEntry, 'label' | 'description'> & Partial<DocEntry> = props.title
  ? { label: props.title, description: props.description ?? '' }
  : useDocPage()

// Component pages end with how they differ from Base UI, read from the library's parity notes.
const paritySlug = page.section === 'components' ? page.to?.split('/').pop() : undefined
const toc = computed(() =>
  paritySlug
    ? [...props.toc, { id: 'base-ui-differences', label: 'Differences from Base UI' }]
    : props.toc,
)
</script>

<template>
  <article class="doc" data-pagefind-body>
    <header class="doc-header">
      <div class="doc-header-inner">
        <div class="doc-title-row">
          <h1 class="doc-title">{{ page.label }}</h1>
          <div v-if="$slots.links" class="doc-links"><slot name="links" /></div>
          <DocPageActions v-if="page.to" :path="page.to" />
        </div>
        <p class="doc-description">{{ page.description }}</p>
      </div>
    </header>
    <div class="doc-body">
      <div class="doc-content">
        <slot />
        <DocParity v-if="paritySlug" :slug="paritySlug" :label="page.label" />
      </div>
      <aside class="doc-aside" data-pagefind-ignore>
        <DocToc :items="toc" />
      </aside>
    </div>
  </article>
</template>
