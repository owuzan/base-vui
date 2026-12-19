<script setup lang="ts">
import { createToastManager, Popover, Toast, useToastManager, type ToastObject } from 'base-vui'
import { PhCopy, PhShareFat, PhX } from '@phosphor-icons/vue'
import { defineComponent, type SlotsType } from 'vue'

const previewUrl = 'https://checkout.preview.acme.dev'
const toastManager = createToastManager()

function copyLink() {
  navigator.clipboard?.writeText(previewUrl).catch(() => {})
  toastManager.add({ title: 'Link copied', description: 'Paste it anywhere to share the preview.' })
}

const ToastList = defineComponent({
  slots: Object as SlotsType<{ default: { toasts: ToastObject[] } }>,
  setup(_, { slots }) {
    const { toasts } = useToastManager()
    return () => slots.default({ toasts: toasts.value })
  },
})
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <Popover.Root modal>
      <Popover.Trigger class="button popover-trigger">
        <PhShareFat :size="16" />
        Share preview
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner class="positioner" :side-offset="8">
          <Popover.Popup class="popup popover-popup">
            <div class="popover-header">
              <Popover.Title class="popover-title">Share preview</Popover.Title>
              <Popover.Close
                class="button popover-close"
                data-variant="ghost"
                data-shape="square"
                data-size="sm"
                aria-label="Close"
              >
                <PhX :size="14" />
              </Popover.Close>
            </div>
            <Popover.Description class="popover-description">
              Anyone with the link can view this deployment until the branch is merged.
            </Popover.Description>
            <div class="popover-share-row">
              <input class="input" :value="previewUrl" readonly aria-label="Preview link" />
              <button type="button" class="button" @click="copyLink">
                <PhCopy :size="16" />
                Copy
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content">
              <Toast.Title class="toast-title" />
              <Toast.Description class="toast-description" />
            </Toast.Content>
            <Toast.Close class="toast-close" aria-label="Dismiss notification">
              <PhX :size="12" />
            </Toast.Close>
          </Toast.Root>
        </ToastList>
      </Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>
