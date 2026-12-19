<script setup lang="ts">
import { ScrollArea } from 'base-vui-core'
import { PhArrowUp } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'

const months = [
  { month: 'December', changes: ['Usage alerts', 'Branch protection rules', 'Audit log export'] },
  { month: 'November', changes: ['Preview comments', 'Scoped variables', 'Live deploy logs'] },
  { month: 'October', changes: ['Automatic DNS checks', 'Shared build cache', 'Safer rollbacks'] },
  { month: 'September', changes: ['Viewer role', 'Webhook retries', 'QR codes in the CLI'] },
  { month: 'August', changes: ['Monorepo roots', 'Branch deploy hooks', 'Faster cold starts'] },
]

const viewport = useTemplateRef<InstanceType<typeof ScrollArea.Viewport>>('viewport')

function backToTop() {
  const el: HTMLElement | undefined = viewport.value?.$el
  el?.scrollTo({ top: 0, behavior: 'smooth' })
  el?.focus({ preventScroll: true })
}
</script>

<template>
  <ScrollArea.Root
    class="scroll-area scroll-area-card scroll-area-changelog"
    :overflow-edge-threshold="{ yStart: 120 }"
  >
    <ScrollArea.Viewport ref="viewport" class="scroll-area-viewport" aria-label="Changelog">
      <ScrollArea.Content class="scroll-area-prose">
        <section v-for="entry in months" :key="entry.month">
          <h4>{{ entry.month }}</h4>
          <ul>
            <li v-for="change in entry.changes" :key="change">{{ change }}</li>
          </ul>
        </section>
      </ScrollArea.Content>
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar class="scrollbar">
      <ScrollArea.Thumb class="scrollbar-thumb" />
    </ScrollArea.Scrollbar>
    <button type="button" class="button scroll-area-back-to-top" data-size="sm" @click="backToTop">
      <PhArrowUp :size="14" />
      Back to top
    </button>
  </ScrollArea.Root>
</template>
