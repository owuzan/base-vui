<script setup lang="ts">
import { PreviewCard } from 'base-vui'
import { PhArrowSquareOut } from '@phosphor-icons/vue'

interface Page {
  title: string
  path: string
  summary: string
}

const pages: Page[] = [
  {
    title: 'Dialog',
    path: '/components/dialog',
    summary: 'A popup that opens on top of the page and takes focus until it is dismissed.',
  },
  {
    title: 'Popover',
    path: '/components/popover',
    summary: 'An accessible popup anchored to a button, for content and controls.',
  },
  {
    title: 'Menu',
    path: '/components/menu',
    summary: 'A list of actions in a popup, opened from a button.',
  },
]

const pageCard = PreviewCard.createHandle<Page>()
</script>

<template>
  <nav class="preview-card-related" aria-label="Related components">
    <span class="preview-card-related-label">Related</span>
    <PreviewCard.Trigger
      v-for="item in pages"
      :key="item.path"
      :handle="pageCard"
      :payload="item"
      :href="item.path"
      class="preview-card-link"
    >
      {{ item.title }}
    </PreviewCard.Trigger>
  </nav>

  <PreviewCard.Root v-slot="{ payload }" :handle="pageCard">
    <PreviewCard.Portal>
      <PreviewCard.Positioner class="positioner" :side-offset="8">
        <PreviewCard.Popup class="popup preview-card-popup">
          <PreviewCard.Arrow class="preview-card-arrow" />
          <div class="preview-card-page-thumb" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span class="preview-card-title">{{ payload?.title }}</span>
          <p class="preview-card-summary">{{ payload?.summary }}</p>
          <span class="preview-card-url">
            <PhArrowSquareOut :size="14" />
            {{ payload?.path }}
          </span>
        </PreviewCard.Popup>
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  </PreviewCard.Root>
</template>
