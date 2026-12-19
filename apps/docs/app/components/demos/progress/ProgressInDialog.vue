<script setup lang="ts">
import {
  Button,
  createToastManager,
  Dialog,
  Progress,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhX } from '@phosphor-icons/vue'
import { defineComponent, onBeforeUnmount, ref, type SlotsType } from 'vue'

type Phase = 'idle' | 'preparing' | 'restoring' | 'done'

const toastManager = createToastManager()
const open = ref(false)
const phase = ref<Phase>('idle')
const progress = ref<number | null>(0)
let timer: ReturnType<typeof setTimeout> | undefined

function stop() {
  clearTimeout(timer)
  clearInterval(timer)
}

function reset() {
  stop()
  phase.value = 'idle'
  progress.value = 0
}

function restore() {
  phase.value = 'preparing'
  progress.value = null
  timer = setTimeout(() => {
    phase.value = 'restoring'
    progress.value = 0
    timer = setInterval(() => {
      progress.value = Math.min(100, (progress.value ?? 0) + 8)
      if (progress.value < 100) return
      stop()
      phase.value = 'done'
      toastManager.add({
        type: 'success',
        title: 'Backup restored',
        description: '1,284 files from the Dec 18 snapshot.',
      })
    }, 200)
  }, 800)
}

const primaryText: Record<Phase, string> = {
  idle: 'Restore',
  preparing: 'Restoring…',
  restoring: 'Restoring…',
  done: 'Done',
}

function onPrimary() {
  if (phase.value === 'idle') restore()
  else if (phase.value === 'done') open.value = false
}

function onOpenChange(value: boolean) {
  if (value || phase.value !== 'done') reset()
}

onBeforeUnmount(stop)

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
    <Dialog.Root v-model:open="open" @open-change="onOpenChange">
      <Dialog.Trigger class="button">Restore backup</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Restore backup</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Replace the workspace with the snapshot taken on Dec 18 at 02:00.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <Progress.Root :value="progress" class="progress progress-dialog">
              <Progress.Label class="progress-label">
                {{ phase === 'preparing' ? 'Verifying snapshot' : 'Restoring files' }}
              </Progress.Label>
              <Progress.Value class="progress-value" />
              <Progress.Track class="progress-track">
                <Progress.Indicator class="progress-indicator" />
              </Progress.Track>
            </Progress.Root>
          </div>
          <div class="dialog-footer">
            <Dialog.Close v-if="phase !== 'done'" class="button">Cancel</Dialog.Close>
            <Button
              class="button"
              data-variant="primary"
              :disabled="phase === 'preparing' || phase === 'restoring'"
              focusable-when-disabled
              @click="onPrimary"
            >
              {{ primaryText[phase] }}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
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
