<script setup lang="ts">
import type { HighlightedSnippet } from '~/types/snippet'
import { Tabs } from '@owuzan/vue-base'

defineProps<{ snippet: HighlightedSnippet; id?: string; title?: string }>()
</script>

<template>
  <section class="example" :aria-labelledby="id">
    <template v-if="title && id">
      <DocHeading :id="id" :level="3">{{ title }}</DocHeading>
      <p v-if="$slots.caption" class="example-caption"><slot name="caption" /></p>
    </template>
    <div class="example-frame">
      <div class="example-preview" data-pagefind-ignore><slot /></div>
      <Tabs.Root default-value="template" class="example-source" data-pagefind-ignore>
        <Tabs.List
          class="tabs-list example-tabs"
          data-variant="segmented"
          :aria-label="`${title ?? 'Example'} source`"
        >
          <Tabs.Tab value="template" class="tab">Template</Tabs.Tab>
          <Tabs.Tab v-if="snippet.css" value="css" class="tab">CSS</Tabs.Tab>
          <Tabs.Indicator class="tabs-indicator" />
        </Tabs.List>
        <Tabs.Panel value="template" class="example-panel">
          <CodeBlock :snippet="snippet" class="example-code" />
        </Tabs.Panel>
        <Tabs.Panel v-if="snippet.css" value="css" class="example-panel">
          <CodeBlock :snippet="snippet.css" class="example-code" />
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  </section>
</template>
