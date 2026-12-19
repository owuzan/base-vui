<script setup lang="ts">
import { createToastManager, Toast, useToastManager, type ToastObject } from 'base-vui'
import { PhX } from '@phosphor-icons/vue'
import { defineComponent, type SlotsType } from 'vue'

const toastManager = createToastManager()
let invites = 0

function invite() {
  invites += 1
  toastManager.add({
    title: 'Invitation sent',
    description: `${invites} ${invites === 1 ? 'person has' : 'people have'} been invited.`,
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
    <button type="button" class="button" @click="invite">Send invite</button>
    <Toast.Portal>
      <Toast.Viewport class="toast-top-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root
            v-for="toast in toasts"
            :key="toast.id"
            :toast
            swipe-direction="up"
            class="toast-top"
          >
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
