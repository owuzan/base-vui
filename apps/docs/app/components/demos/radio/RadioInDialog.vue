<script setup lang="ts">
import {
  createToastManager,
  Dialog,
  Radio,
  RadioGroup,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhX } from '@phosphor-icons/vue'
import { defineComponent, ref, useId, type SlotsType } from 'vue'

const levels = [
  { value: 'private', label: 'Private', description: 'Only you can open the project.' },
  { value: 'team', label: 'Team', description: 'Everyone in Acme can view and comment.' },
  { value: 'public', label: 'Public', description: 'Anyone with the link can view it.' },
]
const labels: Record<string, string> = { private: 'Private', team: 'Team', public: 'Public' }
const visibility = ref('team')
const draft = ref(visibility.value)
const legendId = useId()
const toastManager = createToastManager()

function save() {
  visibility.value = draft.value
  toastManager.add({
    title: 'Visibility updated',
    description: `The project is now ${labels[draft.value]!.toLowerCase()}.`,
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
    <Dialog.Root @open-change="(open) => open && (draft = visibility)">
      <Dialog.Trigger class="button">Change visibility</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Project visibility</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Choose who can see this project.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <div class="field">
              <div :id="legendId" class="field-label">Visible to</div>
              <RadioGroup v-model="draft" :aria-labelledby="legendId" class="radio-cards">
                <label v-for="level in levels" :key="level.value" class="radio-card">
                  <Radio.Root :value="level.value" class="radio">
                    <Radio.Indicator class="radio-indicator" />
                  </Radio.Root>
                  <span class="radio-card-text">
                    <span class="radio-card-title">{{ level.label }}</span>
                    <span class="radio-card-description">{{ level.description }}</span>
                  </span>
                </label>
              </RadioGroup>
            </div>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <Dialog.Close class="button" data-variant="primary" @click="save">Save</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="demo-readout">
      Visibility: <output data-testid="visibility">{{ labels[visibility] }}</output>
    </p>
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
