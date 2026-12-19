<script setup lang="ts">
import {
  Accordion,
  createToastManager,
  Dialog,
  ScrollArea,
  Select,
  Switch,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhCaretDown, PhCaretUpDown, PhCheck, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()

const digests = { daily: 'Daily', weekly: 'Weekly', never: 'Never' }
const digest = ref('weekly')
const productUpdates = ref(true)
const mentions = ref(true)
const deployStatus = ref(false)

function sendTest() {
  toastManager.add({
    title: 'Test notification sent',
    description: 'Check your phone for a push from Acme.',
  })
}

function save() {
  toastManager.add({ title: 'Notification settings saved' })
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
      <Dialog.Trigger class="button">Notification settings</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup accordion-dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Notification settings</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Choose how Acme reaches you about your projects.
            </Dialog.Description>
          </div>
          <ScrollArea.Root class="scroll-area accordion-dialog-scroll">
            <ScrollArea.Viewport
              class="scroll-area-viewport accordion-dialog-viewport"
              aria-label="Notification channels"
            >
              <ScrollArea.Content class="accordion-dialog-content">
                <Accordion.Root :default-value="['email']" class="accordion">
                  <Accordion.Item value="email" class="accordion-item">
                    <Accordion.Header class="accordion-header">
                      <Accordion.Trigger class="accordion-trigger">
                        Email
                        <PhCaretDown class="accordion-trigger-icon" :size="16" />
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Panel class="accordion-panel">
                      <div class="accordion-content accordion-settings">
                        <div class="accordion-setting">
                          <span id="product-updates-label">Product updates</span>
                          <Switch.Root
                            v-model:checked="productUpdates"
                            class="switch"
                            aria-labelledby="product-updates-label"
                          >
                            <Switch.Thumb class="switch-thumb" />
                          </Switch.Root>
                        </div>
                        <div class="accordion-setting">
                          <span id="digest-label">Activity digest</span>
                          <Select.Root v-model="digest" :items="digests">
                            <Select.Trigger
                              class="select-trigger"
                              data-size="sm"
                              aria-labelledby="digest-label"
                            >
                              <Select.Value class="select-value" />
                              <Select.Icon class="select-icon">
                                <PhCaretUpDown :size="14" />
                              </Select.Icon>
                            </Select.Trigger>
                            <Select.Portal>
                              <Select.Positioner class="positioner">
                                <Select.Popup class="popup select-popup">
                                  <Select.List class="select-list">
                                    <Select.Item
                                      v-for="(label, value) in digests"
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
                    </Accordion.Panel>
                  </Accordion.Item>
                  <Accordion.Item value="push" class="accordion-item">
                    <Accordion.Header class="accordion-header">
                      <Accordion.Trigger class="accordion-trigger">
                        Mobile push
                        <PhCaretDown class="accordion-trigger-icon" :size="16" />
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Panel class="accordion-panel">
                      <div class="accordion-content accordion-settings">
                        <div class="accordion-setting">
                          <span id="mentions-label">Mentions and replies</span>
                          <Switch.Root
                            v-model:checked="mentions"
                            class="switch"
                            aria-labelledby="mentions-label"
                          >
                            <Switch.Thumb class="switch-thumb" />
                          </Switch.Root>
                        </div>
                        <div class="accordion-setting">
                          <span id="deploy-status-label">Deploy status</span>
                          <Switch.Root
                            v-model:checked="deployStatus"
                            class="switch"
                            aria-labelledby="deploy-status-label"
                          >
                            <Switch.Thumb class="switch-thumb" />
                          </Switch.Root>
                        </div>
                        <button type="button" class="button" data-size="sm" @click="sendTest">
                          Send test notification
                        </button>
                      </div>
                    </Accordion.Panel>
                  </Accordion.Item>
                  <Accordion.Item value="security" disabled class="accordion-item">
                    <Accordion.Header class="accordion-header">
                      <Accordion.Trigger class="accordion-trigger">
                        <span class="accordion-trigger-label">
                          Security alerts
                          <span class="badge">Always on</span>
                        </span>
                        <PhCaretDown class="accordion-trigger-icon" :size="16" />
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Panel class="accordion-panel">
                      <div class="accordion-content">
                        Sign-ins from new devices and changes to your password.
                      </div>
                    </Accordion.Panel>
                  </Accordion.Item>
                </Accordion.Root>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
          <div class="dialog-footer">
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <Dialog.Close class="button" data-variant="primary" @click="save">Save</Dialog.Close>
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
