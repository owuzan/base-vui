<script setup lang="ts">
import {
  Collapsible,
  createToastManager,
  Dialog,
  ScrollArea,
  Select,
  Switch,
  Toast,
  useToastManager,
  type ToastObject,
} from 'base-vui'
import { PhCaretRight, PhCaretUpDown, PhCheck, PhCopy, PhX } from '@phosphor-icons/vue'
import { computed, defineComponent, ref, type SlotsType } from 'vue'

const toastManager = createToastManager()

const expirations = { '7': '7 days', '30': '30 days', '90': '90 days', never: 'No expiration' }
const name = ref('CI deploys')
const expiration = ref('30')
const scopes = ref([
  { id: 'projects-read', label: 'Read projects', enabled: true },
  { id: 'deployments-write', label: 'Create deployments', enabled: true },
  { id: 'domains-write', label: 'Manage domains', enabled: false },
  { id: 'billing-read', label: 'Read billing', enabled: false },
])

const request = computed(() => {
  const enabled = scopes.value.filter((scope) => scope.enabled).map((scope) => scope.id)
  const body = JSON.stringify({
    name: name.value,
    expiresInDays: expiration.value === 'never' ? null : Number(expiration.value),
    scopes: enabled,
  })
  return `curl -X POST https://api.acme.dev/v1/tokens \\\n  -H "Authorization: Bearer $ACME_TOKEN" \\\n  -d '${body}'`
})

function copyRequest() {
  navigator.clipboard?.writeText(request.value).catch(() => {})
  toastManager.add({ title: 'Request copied', description: 'Paste it into your terminal.' })
}

function create() {
  toastManager.add({ type: 'success', title: 'Token created', description: name.value })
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
      <Dialog.Trigger class="button">Create API token</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup collapsible-dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Create API token</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Tokens act on your behalf. Give them only the access they need.
            </Dialog.Description>
          </div>
          <ScrollArea.Root class="scroll-area collapsible-dialog-scroll">
            <ScrollArea.Viewport
              class="scroll-area-viewport collapsible-dialog-viewport"
              aria-label="Token settings"
            >
              <ScrollArea.Content class="collapsible-dialog-content">
                <label class="field">
                  <span class="field-label">Name</span>
                  <input v-model="name" class="input" autocomplete="off" />
                </label>
                <div class="field">
                  <span id="token-expiration-label" class="field-label">Expiration</span>
                  <Select.Root v-model="expiration" :items="expirations">
                    <Select.Trigger class="select-trigger" aria-labelledby="token-expiration-label">
                      <Select.Value class="select-value" />
                      <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Positioner class="positioner">
                        <Select.Popup class="popup select-popup">
                          <Select.List class="select-list">
                            <Select.Item
                              v-for="(label, value) in expirations"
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
                <Collapsible.Root default-open class="collapsible-section">
                  <Collapsible.Trigger class="collapsible-trigger" data-size="sm">
                    <PhCaretRight class="collapsible-trigger-icon" :size="12" weight="bold" />
                    Permissions
                  </Collapsible.Trigger>
                  <Collapsible.Panel class="collapsible-panel">
                    <div class="collapsible-fields">
                      <div v-for="scope in scopes" :key="scope.id" class="collapsible-setting">
                        <span :id="`${scope.id}-label`">{{ scope.label }}</span>
                        <Switch.Root
                          v-model:checked="scope.enabled"
                          class="switch"
                          :aria-labelledby="`${scope.id}-label`"
                        >
                          <Switch.Thumb class="switch-thumb" />
                        </Switch.Root>
                      </div>
                    </div>
                  </Collapsible.Panel>
                </Collapsible.Root>
                <Collapsible.Root class="collapsible-section">
                  <Collapsible.Trigger class="collapsible-trigger" data-size="sm">
                    <PhCaretRight class="collapsible-trigger-icon" :size="12" weight="bold" />
                    Request preview
                  </Collapsible.Trigger>
                  <Collapsible.Panel class="collapsible-panel">
                    <div class="collapsible-fields">
                      <ScrollArea.Root class="scroll-area collapsible-code">
                        <ScrollArea.Viewport
                          class="scroll-area-viewport"
                          aria-label="Request preview"
                        >
                          <pre class="collapsible-code-block">{{ request }}</pre>
                        </ScrollArea.Viewport>
                        <ScrollArea.Scrollbar orientation="horizontal" class="scrollbar">
                          <ScrollArea.Thumb class="scrollbar-thumb" />
                        </ScrollArea.Scrollbar>
                      </ScrollArea.Root>
                      <button type="button" class="button" data-size="sm" @click="copyRequest">
                        <PhCopy :size="14" />
                        Copy request
                      </button>
                    </div>
                  </Collapsible.Panel>
                </Collapsible.Root>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
          <div class="dialog-footer">
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <Dialog.Close class="button" data-variant="primary" @click="create">
              Create token
            </Dialog.Close>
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
