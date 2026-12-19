<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Input,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhUserPlus, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const email = ref('')
const invited = ref(['grace@acme.dev'])
const toastManager = createToastManager()

function invite() {
  const address = email.value.trim()
  if (!address || invited.value.includes(address)) return
  invited.value.push(address)
  email.value = ''
  const id = toastManager.add({
    title: 'Invitation sent',
    description: address,
    actionProps: {
      children: 'Undo',
      onClick() {
        invited.value = invited.value.filter((item) => item !== address)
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
        <PhUserPlus :size="16" />
        Invite people
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Invite people</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Each address gets an email with a link to join.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <form class="input-invite-form" @submit.prevent="invite">
              <Input
                v-model="email"
                type="email"
                required
                placeholder="name@acme.dev"
                aria-label="Email address"
                class="input"
              />
              <button type="submit" class="button" data-variant="primary">Invite</button>
            </form>
            <ul class="input-invite-list" aria-label="Invited">
              <li v-for="address in invited" :key="address" class="input-invite">
                {{ address }}
              </li>
            </ul>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Done</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="demo-readout">
      Invited: <output data-testid="invited">{{ invited.length }}</output>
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
