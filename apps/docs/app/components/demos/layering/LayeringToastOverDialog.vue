<script setup lang="ts">
import { createToastManager, Dialog, Toast, useToastManager, type ToastObject } from 'base-vui'
import { PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const allKeys = ['Production', 'Staging', 'CI']
const keys = ref([...allKeys])

function revoke(name: string) {
  keys.value = keys.value.filter((key) => key !== name)
  const id = toastManager.add({
    title: `${name} key revoked`,
    description: 'Requests signed with it now fail.',
    timeout: 10000,
    actionProps: {
      children: 'Undo',
      onClick() {
        keys.value = allKeys.filter((key) => key === name || keys.value.includes(key))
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
    <div class="layering-stack">
      <Dialog.Root>
        <Dialog.Trigger class="button">API keys</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop class="dialog-backdrop" />
          <Dialog.Popup class="dialog-popup">
            <div class="dialog-header">
              <Dialog.Title class="dialog-title">API keys</Dialog.Title>
              <Dialog.Description class="dialog-description">
                Revoked keys stop working right away.
              </Dialog.Description>
            </div>
            <ul class="dialog-body layering-keys">
              <li v-for="key in keys" :key class="layering-key">
                <span>{{ key }}</span>
                <button
                  type="button"
                  class="button"
                  data-variant="destructive"
                  data-size="sm"
                  :aria-label="`Revoke ${key} key`"
                  @click="revoke(key)"
                >
                  Revoke
                </button>
              </li>
              <li v-if="keys.length === 0" class="layering-key">No active keys.</li>
            </ul>
            <div class="dialog-footer">
              <Dialog.Close class="button">Done</Dialog.Close>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <p class="demo-readout">
        Active keys: <output data-testid="layering-keys">{{ keys.length }}</output>
      </p>
    </div>
    <Toast.Portal>
      <Toast.Viewport class="toast-viewport">
        <ToastList v-slot="{ toasts }">
          <Toast.Root v-for="toast in toasts" :key="toast.id" :toast class="toast">
            <Toast.Content class="toast-content layering-toast-row">
              <div class="layering-toast-text">
                <Toast.Title class="toast-title" />
                <Toast.Description class="toast-description" />
              </div>
              <Toast.Action class="button" data-size="sm" />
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
