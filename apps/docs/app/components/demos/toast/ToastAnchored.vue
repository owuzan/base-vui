<script setup lang="ts">
import { createToastManager, Toast } from 'base-vui-core'
import { PhCopy } from '@phosphor-icons/vue'
import { ref } from 'vue'
import ToastList from './ToastList.vue'

const apiKey = 'sk_live_4f9a2c7e1b'
const toastManager = createToastManager()
const copyButton = ref<HTMLButtonElement | null>(null)

function copy() {
  navigator.clipboard?.writeText(apiKey).catch(() => {})
  toastManager.add({
    id: 'copied',
    description: 'Copied to clipboard',
    timeout: 1500,
    positionerProps: { anchor: copyButton.value, sideOffset: 10 },
  })
}
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <div class="toast-key">
      <code class="toast-key-value">{{ apiKey }}</code>
      <button
        ref="copyButton"
        type="button"
        class="button"
        data-variant="ghost"
        data-size="sm"
        data-shape="square"
        aria-label="Copy API key"
        @click="copy"
      >
        <PhCopy :size="16" />
      </button>
    </div>
    <Toast.Portal>
      <Toast.Viewport>
        <ToastList v-slot="{ toasts }">
          <Toast.Positioner
            v-for="toast in toasts"
            :key="toast.id"
            :toast
            class="toast-anchored-positioner"
          >
            <Toast.Root :toast class="toast-anchored">
              <Toast.Arrow class="tooltip-arrow" />
              <Toast.Description class="toast-anchored-text" />
            </Toast.Root>
          </Toast.Positioner>
        </ToastList>
      </Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
</template>
