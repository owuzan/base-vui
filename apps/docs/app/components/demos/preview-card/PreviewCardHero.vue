<script setup lang="ts">
import { PreviewCard } from 'base-vui'
import { PhGitFork, PhStar } from '@phosphor-icons/vue'
</script>

<template>
  <PreviewCard.Root>
    <p class="preview-card-text">
      Every component builds on the reactivity system from
      <PreviewCard.Trigger class="preview-card-link" href="https://github.com/vuejs/core"
        >vuejs/core</PreviewCard.Trigger
      >, so a change to the open state only updates the parts that read it.
    </p>
    <PreviewCard.Portal>
      <PreviewCard.Positioner class="positioner" :side-offset="8">
        <PreviewCard.Popup class="popup preview-card-popup">
          <PreviewCard.Arrow class="preview-card-arrow" />
          <div class="preview-card-heading">
            <span class="preview-card-avatar" data-shape="square" aria-hidden="true">V</span>
            <span class="preview-card-title">
              <span class="preview-card-subtle">vuejs /</span>
              core
            </span>
            <span class="badge">Public</span>
          </div>
          <p class="preview-card-summary">
            The progressive JavaScript framework for building web user interfaces. Approachable,
            performant and versatile.
          </p>
          <ul class="preview-card-stats">
            <li>
              <span class="preview-card-language-dot" aria-hidden="true" />
              TypeScript
            </li>
            <li>
              <PhStar :size="14" />
              50.1k
            </li>
            <li>
              <PhGitFork :size="14" />
              8.7k
            </li>
          </ul>
        </PreviewCard.Popup>
      </PreviewCard.Positioner>
    </PreviewCard.Portal>
  </PreviewCard.Root>
</template>
