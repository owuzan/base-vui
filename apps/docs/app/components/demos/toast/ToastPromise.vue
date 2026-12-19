<script setup lang="ts">
import { createToastManager, Toast, useToastManager, type ToastObject } from 'base-vui'
import { PhCheckCircle, PhSpinnerGap, PhWarningCircle, PhX } from '@phosphor-icons/vue'
import { defineComponent, type SlotsType } from 'vue'

const toastManager = createToastManager()

function upload(file: string, sizeInMb: number) {
  const request = new Promise<string>((resolve, reject) => {
    setTimeout(() => {
      if (sizeInMb > 10) reject(new Error(`${file} is ${sizeInMb} MB. The limit is 10 MB.`))
      else resolve(file)
    }, 2000)
  })
  toastManager
    .promise(request, {
      loading: { title: `Uploading ${file}`, description: 'This takes a few seconds.' },
      success: (name) => ({ title: 'Upload complete', description: `${name} is ready to share.` }),
      error: (error) => ({ title: 'Upload failed', description: (error as Error).message }),
    })
    .catch(() => {})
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
    <button type="button" class="button" @click="upload('invoice.pdf', 2)">Upload invoice</button>
    <button type="button" class="button" @click="upload('recording.mov', 48)">
      Upload recording
    </button>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content toast-row">
              <span class="toast-icon">
                <PhSpinnerGap v-if="toast.type === 'loading'" :size="18" class="toast-spinner" />
                <PhCheckCircle v-else-if="toast.type === 'success'" :size="18" weight="fill" />
                <PhWarningCircle v-else-if="toast.type === 'error'" :size="18" weight="fill" />
              </span>
              <div class="toast-text">
                <Toast.Title class="toast-title" />
                <Toast.Description class="toast-description" />
              </div>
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
