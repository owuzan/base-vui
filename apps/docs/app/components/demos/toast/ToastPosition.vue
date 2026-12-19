<script setup lang="ts">
import { createToastManager, Toast } from 'base-vui-core'
import { PhX } from '@phosphor-icons/vue'
import ToastList from './ToastList.vue'

const toastManager = createToastManager()
let invites = 0

function invite() {
  invites += 1
  toastManager.add({
    title: 'Invitation sent',
    description: `${invites} ${invites === 1 ? 'person has' : 'people have'} been invited.`,
  })
}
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
