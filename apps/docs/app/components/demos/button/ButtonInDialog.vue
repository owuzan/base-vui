<script setup lang="ts">
import {
  Button,
  createToastManager,
  Dialog,
  Toast,
  useToastManager,
  type DialogOpenChangeDetails,
  type ToastObject,
} from 'base-vui'
import { PhCopy, PhSpinnerGap, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const open = ref(false)
const deleting = ref(false)
const projectId = 'prj_8c41d2'

function copyId() {
  navigator.clipboard?.writeText(projectId).catch(() => {})
  toastManager.add({ title: 'Project ID copied', description: projectId })
}

function onOpenChange(next: boolean, details: DialogOpenChangeDetails) {
  if (!next && deleting.value) details.cancel()
}

async function deleteProject() {
  deleting.value = true
  await new Promise((resolve) => setTimeout(resolve, 1200))
  deleting.value = false
  open.value = false
  toastManager.add({ title: 'Project deleted', description: 'acme-storefront is gone.' })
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
    <Dialog.Root v-model:open="open" @open-change="onOpenChange">
      <Dialog.Trigger class="button" data-variant="destructive">Delete project</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Delete acme-storefront?</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Deployments, domains and environment variables are removed. Copy the project ID if
              support needs to restore it.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <div class="button-id-row">
              <code class="button-id">{{ projectId }}</code>
              <Button class="button" data-size="sm" :disabled="deleting" @click="copyId">
                <PhCopy :size="14" />
                Copy ID
              </Button>
            </div>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button" :disabled="deleting">Cancel</Dialog.Close>
            <Button
              class="button"
              data-variant="destructive"
              :disabled="deleting"
              focusable-when-disabled
              @click="deleteProject"
            >
              <PhSpinnerGap v-if="deleting" class="button-spinner" :size="16" />
              {{ deleting ? 'Deleting…' : 'Delete project' }}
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
