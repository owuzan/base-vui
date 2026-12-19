<script setup lang="ts">
import {
  AlertDialog,
  createToastManager,
  Dialog,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhTrash, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

interface EnvVar {
  name: string
  scope: string
}

const toastManager = createToastManager()
const removeDialog = AlertDialog.createHandle<EnvVar>()
const variables = ref<EnvVar[]>([
  { name: 'DATABASE_URL', scope: 'Production' },
  { name: 'STRIPE_SECRET_KEY', scope: 'Production, Preview' },
  { name: 'SENTRY_DSN', scope: 'All environments' },
])

function remove(variable: EnvVar | undefined) {
  if (!variable) return
  const index = variables.value.findIndex((item) => item.name === variable.name)
  if (index === -1) return
  variables.value.splice(index, 1)
  const id = toastManager.add({
    title: `${variable.name} removed`,
    description: 'Redeploy to apply the change.',
    timeout: 8000,
    actionProps: {
      children: 'Undo',
      onClick() {
        variables.value.splice(index, 0, variable)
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
      <Dialog.Trigger class="button">Environment variables</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup alert-dialog-parent" data-size="lg">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Environment variables</Dialog.Title>
            <Dialog.Description class="dialog-description">
              {{ variables.length }} variables are available to builds and functions.
            </Dialog.Description>
          </div>
          <AlertDialog.Root v-slot="{ payload }" :handle="removeDialog">
            <div class="dialog-body">
              <ul class="alert-dialog-key-list alert-dialog-env-list" aria-label="Variables">
                <li v-for="variable in variables" :key="variable.name" class="alert-dialog-key">
                  <span class="alert-dialog-key-text">
                    <code class="alert-dialog-env-name">{{ variable.name }}</code>
                    <span class="alert-dialog-key-meta">{{ variable.scope }}</span>
                  </span>
                  <AlertDialog.Trigger
                    :handle="removeDialog"
                    :payload="variable"
                    class="button"
                    data-variant="ghost"
                    data-shape="square"
                    data-size="sm"
                    :aria-label="`Remove ${variable.name}`"
                  >
                    <PhTrash :size="14" />
                  </AlertDialog.Trigger>
                </li>
                <li v-if="variables.length === 0" class="alert-dialog-key alert-dialog-key-meta">
                  No variables yet.
                </li>
              </ul>
            </div>
            <AlertDialog.Portal>
              <AlertDialog.Popup class="dialog-popup">
                <div class="alert-dialog-header">
                  <AlertDialog.Title class="dialog-title">
                    Remove {{ payload?.name }}?
                  </AlertDialog.Title>
                  <AlertDialog.Description class="dialog-description">
                    Builds that read this variable will fail until you add it again.
                  </AlertDialog.Description>
                </div>
                <div class="dialog-footer">
                  <AlertDialog.Close class="button">Cancel</AlertDialog.Close>
                  <AlertDialog.Close
                    class="button"
                    data-variant="destructive"
                    @click="remove(payload)"
                  >
                    Remove
                  </AlertDialog.Close>
                </div>
              </AlertDialog.Popup>
            </AlertDialog.Portal>
          </AlertDialog.Root>
          <div class="dialog-footer">
            <Dialog.Close class="button">Done</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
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
