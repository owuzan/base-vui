<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Toast,
  Toggle,
  Tooltip,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhBell, PhChatCircle, PhPushPin, PhX } from '@phosphor-icons/vue'
import { defineComponent, reactive, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const open = ref(false)
const text = ref('Shipping dark mode for the dashboard today.')
const settings = reactive({ pin: false, replies: true, notify: false })

const options = [
  { key: 'pin', label: 'Pin to profile', icon: PhPushPin },
  { key: 'replies', label: 'Allow replies', icon: PhChatCircle },
  { key: 'notify', label: 'Notify followers', icon: PhBell },
] as const

function saveDraft() {
  toastManager.add({ title: 'Draft saved', description: 'You can finish it later.' })
}

function publish() {
  open.value = false
  toastManager.add({
    type: 'success',
    title: 'Post published',
    description: settings.pin ? 'Pinned to your profile.' : 'Visible on your timeline.',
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
    <Dialog.Root v-model:open="open">
      <Dialog.Trigger class="button">New post</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">New post</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Share an update with your followers.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <textarea
              v-model="text"
              class="input toggle-composer-text"
              rows="3"
              aria-label="Post text"
            />
            <Tooltip.Provider>
              <div class="toggle-composer-options" role="group" aria-label="Post options">
                <Tooltip.Root v-for="option in options" :key="option.key">
                  <Tooltip.Trigger as-child>
                    <Toggle
                      v-model:pressed="settings[option.key]"
                      class="toggle"
                      data-size="sm"
                      data-shape="square"
                      :aria-label="option.label"
                    >
                      <component :is="option.icon" :size="16" />
                    </Toggle>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Positioner class="positioner" :side-offset="6">
                      <Tooltip.Popup class="toggle-tooltip">{{ option.label }}</Tooltip.Popup>
                    </Tooltip.Positioner>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </div>
            </Tooltip.Provider>
          </div>
          <div class="dialog-footer toggle-composer-footer">
            <button type="button" class="button" data-variant="ghost" @click="saveDraft">
              Save draft
            </button>
            <button
              type="button"
              class="button"
              data-variant="primary"
              :disabled="!text.trim()"
              @click="publish"
            >
              Publish
            </button>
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
