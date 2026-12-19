<script setup lang="ts">
import { createToastManager, Progress, Toast, useToastManager, type ToastObject } from 'base-vui'
import { PhCheckCircle, PhX } from '@phosphor-icons/vue'
import { defineComponent, onBeforeUnmount, type SlotsType } from 'vue'

type UploadData = { progress: number }

const toastManager = createToastManager<UploadData>()
const timers = new Map<string, ReturnType<typeof setInterval>>()

function stop(id: string) {
  clearInterval(timers.get(id))
  timers.delete(id)
}

function upload(count: number) {
  const label = `${count} photo${count > 1 ? 's' : ''}`
  const id = toastManager.add({
    type: 'loading',
    title: `Uploading ${label}`,
    data: { progress: 0 },
    onClose: () => stop(id),
  })
  let progress = 0
  timers.set(
    id,
    setInterval(() => {
      progress = Math.min(100, progress + 100 / (count * 4))
      if (progress < 100) {
        toastManager.update(id, { data: { progress } })
        return
      }
      stop(id)
      toastManager.update(id, {
        type: 'success',
        title: 'Upload complete',
        description: `${label} added to the Summer trip album.`,
        data: { progress },
        timeout: 5000,
      })
    }, 300),
  )
}

onBeforeUnmount(() => timers.forEach((_, id) => stop(id)))

const ToastList = defineComponent({
  slots: Object as SlotsType<{ default: { toasts: ToastObject<UploadData>[] } }>,
  setup(_, { slots }) {
    const { toasts } = useToastManager<UploadData>()
    return () => slots.default({ toasts: toasts.value })
  },
})
</script>

<template>
  <Toast.Provider :toast-manager="toastManager">
    <button type="button" class="button" @click="upload(3)">Upload 3 photos</button>
    <button type="button" class="button" @click="upload(12)">Upload 12 photos</button>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content progress-toast-content">
              <div class="progress-toast-heading">
                <PhCheckCircle
                  v-if="toast.type === 'success'"
                  :size="18"
                  weight="fill"
                  class="progress-toast-icon"
                />
                <Toast.Title class="toast-title" />
              </div>
              <Toast.Description class="toast-description" />
              <Progress.Root
                v-if="toast.type === 'loading'"
                :value="toast.data?.progress ?? 0"
                class="progress progress-inline"
                aria-label="Upload progress"
              >
                <Progress.Track class="progress-track">
                  <Progress.Indicator class="progress-indicator" />
                </Progress.Track>
                <Progress.Value class="progress-value" />
              </Progress.Root>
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
