<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Menu,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhDotsThree, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()
const open = ref(false)
const name = ref('acme-storefront')
const archived = ref(false)

function copyId() {
  navigator.clipboard?.writeText('prj_8c41d2').catch(() => {})
  toastManager.add({ title: 'Project ID copied', description: 'prj_8c41d2' })
}

function archive() {
  archived.value = true
  const id = toastManager.add({
    title: 'Project archived',
    description: 'Deployments are paused until you restore it.',
    timeout: 10000,
    actionProps: {
      children: 'Undo',
      onClick() {
        archived.value = false
        toastManager.close(id)
      },
    },
  })
}

function save() {
  open.value = false
  toastManager.add({ type: 'success', title: 'Settings saved', description: name.value })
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
      <Dialog.Trigger class="button">Project settings</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Project settings</Dialog.Title>
            <Dialog.Description class="dialog-description">
              {{ archived ? 'This project is archived.' : 'This project is active.' }}
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <label class="field">
              <span class="field-label">Project name</span>
              <input v-model="name" class="input" autocomplete="off" />
            </label>
          </div>
          <div class="dialog-footer">
            <Menu.Root>
              <Menu.Trigger
                class="button toast-menu-trigger"
                data-variant="ghost"
                data-shape="square"
                aria-label="More actions"
              >
                <PhDotsThree :size="18" weight="bold" />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner class="positioner" side="top" align="start" :side-offset="6">
                  <Menu.Popup class="popup">
                    <Menu.Item class="popup-item" @click="copyId">Copy project ID</Menu.Item>
                    <Menu.Item class="popup-item" :disabled="archived" @click="archive">
                      Archive project
                    </Menu.Item>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <button type="button" class="button" data-variant="primary" @click="save">Save</button>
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
