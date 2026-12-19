<script setup lang="ts">
import {
  AlertDialog,
  createToastManager,
  Drawer,
  Select,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhCaretUpDown, PhCheck, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const priorities = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' }

const toastManager = createToastManager()
const open = ref(false)
const title = ref('Checkout button overlaps the footer on iPhone SE')
const priority = ref('medium')

function saveDraft() {
  toastManager.add({ title: 'Draft saved', description: title.value })
}

function create() {
  open.value = false
  toastManager.add({ type: 'success', title: 'Issue created', description: title.value })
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
    <Drawer.Root v-model:open="open" swipe-direction="right">
      <Drawer.Trigger class="button">New issue</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop class="drawer-backdrop" />
        <Drawer.Viewport>
          <Drawer.Popup class="drawer-panel">
            <div class="drawer-header">
              <div class="drawer-heading">
                <Drawer.Title class="drawer-title">New issue</Drawer.Title>
                <Drawer.Description class="drawer-description">
                  Filed in the Storefront project.
                </Drawer.Description>
              </div>
            </div>
            <div class="drawer-content">
              <label class="field">
                <span class="field-label">Title</span>
                <input v-model="title" class="input" autocomplete="off" />
              </label>
              <div class="field">
                <span class="field-label">Priority</span>
                <Select.Root v-model="priority" :items="priorities">
                  <Select.Trigger class="select-trigger" aria-label="Priority">
                    <Select.Value class="select-value" />
                    <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner class="positioner">
                      <Select.Popup class="popup select-popup">
                        <Select.List class="select-list">
                          <Select.Item
                            v-for="(label, value) in priorities"
                            :key="value"
                            :value
                            class="popup-item"
                          >
                            <Select.ItemText>{{ label }}</Select.ItemText>
                            <Select.ItemIndicator class="popup-item-indicator">
                              <PhCheck :size="16" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        </Select.List>
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select.Root>
              </div>
            </div>
            <div class="drawer-footer">
              <AlertDialog.Root>
                <AlertDialog.Trigger class="button" data-variant="ghost"
                  >Discard</AlertDialog.Trigger
                >
                <AlertDialog.Portal>
                  <AlertDialog.Backdrop class="dialog-backdrop" />
                  <AlertDialog.Popup class="dialog-popup" data-size="sm">
                    <div class="dialog-header">
                      <AlertDialog.Title class="dialog-title"
                        >Discard this issue?</AlertDialog.Title
                      >
                      <AlertDialog.Description class="dialog-description">
                        The title and priority you entered will be lost.
                      </AlertDialog.Description>
                    </div>
                    <div class="dialog-footer">
                      <AlertDialog.Close class="button">Keep editing</AlertDialog.Close>
                      <AlertDialog.Close
                        class="button"
                        data-variant="destructive"
                        @click="open = false"
                      >
                        Discard
                      </AlertDialog.Close>
                    </div>
                  </AlertDialog.Popup>
                </AlertDialog.Portal>
              </AlertDialog.Root>
              <button type="button" class="button" @click="saveDraft">Save draft</button>
              <button type="button" class="button" data-variant="primary" @click="create">
                Create
              </button>
            </div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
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
