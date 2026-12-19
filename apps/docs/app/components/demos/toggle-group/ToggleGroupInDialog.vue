<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Toast,
  Toggle,
  ToggleGroup,
  useToastManager,
  type ToastObject,
  type ToggleGroupChangeEventDetails,
} from 'base-vui'
import { PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const open = ref(false)
const channels = ref(['email', 'push'])
const digest = ref(['daily'])

const channelOptions = [
  { value: 'email', label: 'Email' },
  { value: 'push', label: 'Push' },
  { value: 'sms', label: 'SMS' },
]

const digestOptions = [
  { value: 'instant', label: 'Instant' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
]

function keepOnePressed(value: string[], details: ToggleGroupChangeEventDetails) {
  if (!value.length) details.cancel()
}

function sendTest() {
  toastManager.add({
    title: 'Test notification sent',
    description: channels.value.length
      ? `Delivered by ${channels.value.length} channel${channels.value.length > 1 ? 's' : ''}.`
      : 'No channels are on, so nothing was delivered.',
  })
}

function save() {
  open.value = false
  toastManager.add({ type: 'success', title: 'Preferences saved' })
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
    <Dialog.Root v-model:open="open">
      <Dialog.Trigger class="button">Notification settings</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Notifications</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Choose how you hear about deploys and incidents.
            </Dialog.Description>
          </div>
          <div class="dialog-body toggle-group-settings">
            <div class="toggle-group-setting">
              <span id="toggle-group-channels-label" class="field-label">Channels</span>
              <ToggleGroup
                v-model="channels"
                multiple
                class="toggle-group"
                aria-labelledby="toggle-group-channels-label"
              >
                <Toggle
                  v-for="option in channelOptions"
                  :key="option.value"
                  :value="option.value"
                  class="toggle-group-item"
                >
                  {{ option.label }}
                </Toggle>
              </ToggleGroup>
            </div>
            <div class="toggle-group-setting">
              <span id="toggle-group-digest-label" class="field-label">Summary</span>
              <ToggleGroup
                v-model="digest"
                class="toggle-group"
                aria-labelledby="toggle-group-digest-label"
                @value-change="keepOnePressed"
              >
                <Toggle
                  v-for="option in digestOptions"
                  :key="option.value"
                  :value="option.value"
                  class="toggle-group-item"
                >
                  {{ option.label }}
                </Toggle>
              </ToggleGroup>
            </div>
          </div>
          <div class="dialog-footer toggle-group-dialog-footer">
            <button type="button" class="button" data-variant="ghost" @click="sendTest">
              Send test
            </button>
            <div class="toggle-group-dialog-actions">
              <Dialog.Close class="button">Cancel</Dialog.Close>
              <button type="button" class="button" data-variant="primary" @click="save">
                Save
              </button>
            </div>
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
