<script setup lang="ts">
import { ScrollArea } from 'base-vui-core'
import { PhCaretLeft, PhCaretRight } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'

const templates = [
  { name: 'Blog', stack: 'Nuxt', description: 'Markdown posts, RSS and an archive page.' },
  { name: 'Store', stack: 'Nuxt', description: 'Product grid, cart and a checkout flow.' },
  { name: 'Dashboard', stack: 'Vite', description: 'Charts, tables and a settings area.' },
  { name: 'Docs', stack: 'VitePress', description: 'Search, sidebar and versioned pages.' },
  { name: 'Portfolio', stack: 'Astro', description: 'Case studies with image galleries.' },
  { name: 'API', stack: 'Nitro', description: 'Typed routes, auth and rate limits.' },
  { name: 'Waitlist', stack: 'Nuxt', description: 'Sign-up form with email confirmation.' },
]

const viewport = useTemplateRef<InstanceType<typeof ScrollArea.Viewport>>('viewport')

function scrollPage(direction: 1 | -1) {
  const el: HTMLElement | undefined = viewport.value?.$el
  el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
}
</script>

<template>
  <ScrollArea.Root
    v-slot="{ overflowXStart, overflowXEnd }"
    class="scroll-area scroll-area-carousel"
  >
    <div class="scroll-area-carousel-header">
      <h4 class="scroll-area-carousel-title">Start from a template</h4>
      <button
        type="button"
        class="button"
        data-variant="ghost"
        data-shape="square"
        data-size="sm"
        aria-label="Previous templates"
        :disabled="!overflowXStart"
        @click="scrollPage(-1)"
      >
        <PhCaretLeft :size="14" />
      </button>
      <button
        type="button"
        class="button"
        data-variant="ghost"
        data-shape="square"
        data-size="sm"
        aria-label="Next templates"
        :disabled="!overflowXEnd"
        @click="scrollPage(1)"
      >
        <PhCaretRight :size="14" />
      </button>
    </div>
    <ScrollArea.Viewport ref="viewport" class="scroll-area-viewport" aria-label="Templates">
      <ScrollArea.Content class="scroll-area-carousel-track">
        <a v-for="item in templates" :key="item.name" href="#" class="scroll-area-template">
          <span class="scroll-area-template-name">{{ item.name }}</span>
          <span class="badge">{{ item.stack }}</span>
          <span class="scroll-area-template-description">{{ item.description }}</span>
        </a>
      </ScrollArea.Content>
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar orientation="horizontal" class="scrollbar">
      <ScrollArea.Thumb class="scrollbar-thumb" />
    </ScrollArea.Scrollbar>
  </ScrollArea.Root>
</template>
