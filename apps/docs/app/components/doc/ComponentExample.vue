<script setup lang="ts">
import type { HighlightedSnippet } from '~/types/snippet'
defineProps<{ snippet: HighlightedSnippet; id?: string; title?: string }>()
</script>

<template>
  <section class="example" :aria-labelledby="id">
    <template v-if="title && id">
      <DocHeading :id="id" :level="3">{{ title }}</DocHeading>
      <p v-if="$slots.caption" class="example-caption"><slot name="caption" /></p>
    </template>
    <div class="example-frame">
      <div class="example-preview"><slot /></div>
      <CodeBlock :snippet="snippet" class="example-code" />
    </div>
  </section>
</template>
