<script setup lang="ts">
import { Dialog, PreviewCard } from 'base-vui'
import { PhX } from '@phosphor-icons/vue'

interface Author {
  handle: string
  initials: string
  name: string
  role: string
}

const ada: Author = {
  handle: 'ada',
  initials: 'AL',
  name: 'Ada Lovelace',
  role: 'Engineering lead',
}
const grace: Author = {
  handle: 'grace',
  initials: 'GH',
  name: 'Grace Hopper',
  role: 'Platform engineer',
}

const commits = [
  { sha: 'a41f9c2', message: 'Cache product images at the edge', author: ada },
  { sha: '7be03d1', message: 'Retry flaky checkout webhooks', author: grace },
  { sha: 'c9d2e88', message: 'Bump the Node runtime to 24', author: ada },
]

const authorCard = PreviewCard.createHandle<Author>()
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">View deployment</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Deployment dpl_8Xk2</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Three commits shipped to production.
          </Dialog.Description>
        </div>
        <Dialog.Close
          class="button dialog-close"
          data-variant="ghost"
          data-shape="square"
          data-size="sm"
          aria-label="Close"
        >
          <PhX :size="16" />
        </Dialog.Close>
        <div class="dialog-body">
          <PreviewCard.Root v-slot="{ payload }" :handle="authorCard">
            <ul class="preview-card-commits">
              <li v-for="commit in commits" :key="commit.sha" class="preview-card-commit">
                <code class="inline-code">{{ commit.sha }}</code>
                <span class="preview-card-commit-text">
                  {{ commit.message }}
                  <span class="preview-card-subtle">
                    by
                    <PreviewCard.Trigger
                      :payload="commit.author"
                      class="preview-card-link"
                      :href="`https://github.com/${commit.author.handle}`"
                      >@{{ commit.author.handle }}</PreviewCard.Trigger
                    >
                  </span>
                </span>
              </li>
            </ul>
            <PreviewCard.Portal>
              <PreviewCard.Positioner class="positioner" :side-offset="8">
                <PreviewCard.Popup class="popup preview-card-popup" data-size="sm">
                  <PreviewCard.Arrow class="preview-card-arrow" />
                  <div class="preview-card-heading">
                    <span class="preview-card-avatar" aria-hidden="true">
                      {{ payload?.initials }}
                    </span>
                    <span class="preview-card-person">
                      <span class="preview-card-title">{{ payload?.name }}</span>
                      <span class="preview-card-subtle">{{ payload?.role }}</span>
                    </span>
                  </div>
                </PreviewCard.Popup>
              </PreviewCard.Positioner>
            </PreviewCard.Portal>
          </PreviewCard.Root>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
