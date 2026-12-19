<script setup lang="ts">
import { PreviewCard } from 'base-vui'
import { PhBookOpenText } from '@phosphor-icons/vue'
</script>

<template>
  <PreviewCard.Root>
    <p class="preview-card-text" data-width="narrow">
      Before shipping hover previews, read
      <PreviewCard.Trigger
        class="preview-card-link"
        href="https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html"
        :delay="200"
        :close-delay="150"
        >the WCAG guidance on content that appears on hover or focus</PreviewCard.Trigger
      >. It explains why the card must stay open while the pointer moves onto it.
    </p>
    <PreviewCard.Portal>
      <PreviewCard.Positioner class="positioner" :side-offset="8">
        <PreviewCard.Popup class="popup preview-card-popup">
          <PreviewCard.Arrow class="preview-card-arrow" />
          <div class="preview-card-heading">
            <span class="preview-card-avatar" data-shape="square" aria-hidden="true">
              <PhBookOpenText :size="18" />
            </span>
            <span class="preview-card-person">
              <span class="preview-card-title">Content on Hover or Focus</span>
              <span class="preview-card-subtle">WCAG 2.2 · Success criterion 1.4.13</span>
            </span>
          </div>
          <p class="preview-card-summary">
            Extra content that appears on hover or focus must be dismissible without moving the
            pointer, hoverable, and persistent until the user dismisses it.
          </p>
        </PreviewCard.Popup>
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  </PreviewCard.Root>
</template>
