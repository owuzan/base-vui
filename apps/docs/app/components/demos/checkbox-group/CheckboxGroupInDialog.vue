<script setup lang="ts">
import {
  Checkbox,
  CheckboxGroup,
  createToastManager,
  Dialog,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhCheck, PhMinus, PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, useId, type SlotsType } from 'vue'

const events = [
  { value: 'deploy-failed', label: 'Deployment failed' },
  { value: 'deploy-ready', label: 'Deployment ready' },
  { value: 'domain-expiring', label: 'Domain expiring' },
  { value: 'usage-limit', label: 'Usage limit reached' },
]
const allEvents = events.map((event) => event.value)

const toastManager = createToastManager()
const open = ref(false)
const saved = ref<string[]>(['deploy-failed', 'usage-limit'])
const draft = ref<string[]>([])
const parentId = useId()

function onOpenChange(next: boolean) {
  if (next) draft.value = [...saved.value]
}

function sendTest() {
  toastManager.add({
    title: 'Test email sent',
    description: `${draft.value.length} of ${allEvents.length} alerts are on.`,
  })
}

function save() {
  saved.value = [...draft.value]
  open.value = false
  toastManager.add({ type: 'success', title: 'Notification settings saved' })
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
      <Dialog.Trigger class="button">Email alerts</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Email alerts</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Choose which project events send you an email.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <CheckboxGroup
              v-model="draft"
              :all-values="allEvents"
              :aria-labelledby="parentId"
              class="checkbox-group checkbox-group-tree"
            >
              <label :id="parentId" class="checkbox-group-item checkbox-group-parent">
                <Checkbox.Root parent class="checkbox-group-checkbox">
                  <Checkbox.Indicator v-slot="{ indeterminate }" class="checkbox-group-indicator">
                    <PhMinus v-if="indeterminate" :size="12" weight="bold" />
                    <PhCheck v-else :size="12" weight="bold" />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                All events
              </label>
              <label v-for="event in events" :key="event.value" class="checkbox-group-item">
                <Checkbox.Root :value="event.value" class="checkbox-group-checkbox">
                  <Checkbox.Indicator class="checkbox-group-indicator">
                    <PhCheck :size="12" weight="bold" />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                {{ event.label }}
              </label>
            </CheckboxGroup>
          </div>
          <div class="dialog-footer">
            <button type="button" class="button checkbox-group-test" @click="sendTest">
              Send test
            </button>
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
