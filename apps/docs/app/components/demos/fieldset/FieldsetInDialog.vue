<script setup lang="ts">
import {
  Checkbox,
  createToastManager,
  Dialog,
  Field,
  Fieldset,
  Form,
  Select,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhCaretUpDown, PhCheck, PhX } from '@phosphor-icons/vue'
import { defineComponent, nextTick, ref, useTemplateRef, type SlotsType } from 'vue'

const toastManager = createToastManager()
const regions = { fra: 'Frankfurt', iad: 'Washington, D.C.', sin: 'Singapore' }

const name = ref('Acme Storefront')
const region = ref<keyof typeof regions>('fra')
const previews = ref(true)
const saving = ref(false)
const submitButton = useTemplateRef<HTMLButtonElement>('submit')

async function save() {
  saving.value = true
  await new Promise((resolve) => setTimeout(resolve, 800))
  saving.value = false
  await nextTick()
  submitButton.value?.focus()
  toastManager.add({
    type: 'success',
    title: 'Settings saved',
    description: `${name.value} now deploys to ${regions[region.value]}.`,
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
      <Dialog.Trigger class="button">Project settings</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Project settings</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Every field is locked while the changes are saved.
            </Dialog.Description>
          </div>
          <Form @form-submit="save">
            <Fieldset.Root :disabled="saving" class="fieldset-dialog">
              <div class="dialog-body">
                <Fieldset.Root class="fieldset-root">
                  <Fieldset.Legend class="fieldset-legend">General</Fieldset.Legend>
                  <Field.Root name="name" class="field">
                    <Field.Label class="field-label">Project name</Field.Label>
                    <Field.Control v-model="name" required autocomplete="off" class="input" />
                    <Field.Error class="field-error" match="valueMissing">
                      Enter a project name.
                    </Field.Error>
                  </Field.Root>
                </Fieldset.Root>
                <Fieldset.Root class="fieldset-root">
                  <Fieldset.Legend class="fieldset-legend">Deployments</Fieldset.Legend>
                  <Field.Root name="region" class="field">
                    <Field.Label :native-label="false" as="div" class="field-label">
                      Region
                    </Field.Label>
                    <Select.Root v-model="region" :items="regions">
                      <Select.Trigger class="select-trigger">
                        <Select.Value class="select-value" />
                        <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
                      </Select.Trigger>
                      <Select.Portal>
                        <Select.Positioner class="positioner">
                          <Select.Popup class="popup select-popup">
                            <Select.List class="select-list">
                              <Select.Item
                                v-for="(label, value) in regions"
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
                  </Field.Root>
                  <Field.Root name="previews" class="fieldset-check">
                    <Checkbox.Root v-model:checked="previews" class="checkbox">
                      <Checkbox.Indicator class="checkbox-indicator">
                        <PhCheck :size="12" weight="bold" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <Field.Label class="fieldset-check-label">
                      Build a preview for every pull request
                    </Field.Label>
                  </Field.Root>
                </Fieldset.Root>
              </div>
              <div class="dialog-footer">
                <Dialog.Close type="button" class="button">Close</Dialog.Close>
                <button ref="submit" type="submit" class="button" data-variant="primary">
                  {{ saving ? 'Saving…' : 'Save changes' }}
                </button>
              </div>
            </Fieldset.Root>
          </Form>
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
