<script setup lang="ts">
import { ScrollArea, Tabs } from 'base-vui-core'

const categories = [
  { name: 'Compute', count: 14 },
  { name: 'Storage', count: 9 },
  { name: 'Networking', count: 12 },
  { name: 'Databases', count: 7 },
  { name: 'AI', count: 11 },
  { name: 'Analytics', count: 5 },
  { name: 'Security', count: 16 },
  { name: 'Developer tools', count: 8 },
  { name: 'Media', count: 4 },
]
</script>

<template>
  <Tabs.Root default-value="Compute" class="tabs-card">
    <ScrollArea.Root class="scroll-area tabs-scroll">
      <ScrollArea.Viewport class="scroll-area-viewport tabs-scroll-viewport">
        <ScrollArea.Content>
          <Tabs.List class="tabs-list" data-variant="underline" aria-label="Product categories">
            <Tabs.Tab
              v-for="category in categories"
              :key="category.name"
              :value="category.name"
              class="tab"
            >
              {{ category.name }}
            </Tabs.Tab>
            <Tabs.Indicator class="tabs-indicator" />
          </Tabs.List>
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar orientation="horizontal" class="scrollbar">
        <ScrollArea.Thumb class="scrollbar-thumb" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
    <Tabs.Panel
      v-for="category in categories"
      :key="category.name"
      :value="category.name"
      class="tabs-panel"
    >
      <p class="tabs-text">{{ category.count }} products in {{ category.name }}.</p>
    </Tabs.Panel>
  </Tabs.Root>
</template>
