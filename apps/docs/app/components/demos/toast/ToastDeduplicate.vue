<script setup lang="ts">
import { createToastManager, Toast, useToastManager, type ToastObject } from 'base-vui'
import { PhFloppyDisk, PhX } from '@phosphor-icons/vue'
import { defineComponent, type SlotsType } from 'vue'

const toastManager = createToastManager()

function saveDraft() {
  toastManager.add({
    id: 'draft-status',
    title: 'Draft saved',
    description: 'Your changes are stored on this device.',
  })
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
    <button type="button" class="button" @click="saveDraft">
      <PhFloppyDisk :size="16" />
      Save draft
    </button>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content">
              <div class="toast-heading">
                <Toast.Title class="toast-title" />
                <span v-if="toast.updateKey" :key="toast.updateKey" class="badge toast-count">
                  ×{{ toast.updateKey + 1 }}
                </span>
              </div>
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
