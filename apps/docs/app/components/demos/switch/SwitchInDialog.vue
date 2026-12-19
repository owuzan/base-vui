<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Switch,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhBell, PhX } from '@phosphor-icons/vue'
import { computed, defineComponent, ref, type SlotsType } from 'vue'

const channels = ref([
  {
    id: 'failures',
    label: 'Failed deployments',
    description: 'As soon as a build fails.',
    on: true,
  },
  {
    id: 'comments',
    label: 'Preview comments',
    description: 'When someone leaves feedback.',
    on: true,
  },
  { id: 'usage', label: 'Usage warnings', description: 'At 80% of your monthly quota.', on: false },
])
const enabledCount = computed(() => channels.value.filter((channel) => channel.on).length)
const toastManager = createToastManager()

function onChange(channel: (typeof channels.value)[number], on: boolean) {
  const id = toastManager.add({
    title: `${channel.label} ${on ? 'on' : 'off'}`,
    description: on ? 'You will get an email.' : 'You will no longer get an email.',
    actionProps: {
      children: 'Undo',
      onClick() {
        channel.on = !on
        toastManager.close(id)
      },
    },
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
    <Dialog.Root>
      <Dialog.Trigger class="button">
        <PhBell :size="16" />
        Notification settings
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Email notifications</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Changes are saved as you make them.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <div class="switch-list">
              <label v-for="channel in channels" :key="channel.id" class="switch-row">
                <span class="switch-row-text">
                  <span class="switch-row-title">{{ channel.label }}</span>
                  <span class="switch-row-description">{{ channel.description }}</span>
                </span>
                <Switch.Root
                  v-model:checked="channel.on"
                  class="switch"
                  @update:checked="(on) => onChange(channel, on)"
                >
                  <Switch.Thumb class="switch-thumb" />
                </Switch.Root>
              </label>
            </div>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Done</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="demo-readout">
      Email notifications:
      <output data-testid="channels">{{ enabledCount }} of {{ channels.length }} on</output>
    </p>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content toast-row">
              <div class="toast-text">
                <Toast.Title class="toast-title" />
                <Toast.Description class="toast-description" />
              </div>
              <Toast.Action class="button toast-action" data-size="sm" />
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
