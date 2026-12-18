<script setup lang="ts">
import { createToastManager, Dialog, Select, Switch, Toast } from '@owuzan/vue-base'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const regions = { fra: 'Frankfurt', iad: 'Washington, D.C.', nrt: 'Tokyo', gru: 'São Paulo' }
const branches = { main: 'main', 'release-2.4': 'release-2.4', 'fix-hydration': 'fix-hydration' }

const toasts = createToastManager()
const region = ref<keyof typeof regions>('fra')
const branch = ref<keyof typeof branches>('main')
const previews = ref(true)
const open = ref(false)

function notifyTeam() {
  toasts.add({
    title: 'Team notified',
    description: `Deploy of ${branch.value} to ${regions[region.value]} is waiting for review.`,
  })
}

function deploy() {
  open.value = false
  toasts.add({
    type: 'success',
    title: 'Deployed',
    description: `${branch.value} is live in ${regions[region.value]}.`,
  })
}
</script>

<template>
  <Toast.Provider :toast-manager="toasts">
    <div class="panel">
      <div class="panel-header">
        <div>
          <p class="panel-title">acme-storefront</p>
          <p class="panel-subtitle">Production environment</p>
        </div>
        <span class="panel-status">Healthy</span>
      </div>

      <div class="panel-row">
        <div>
          <p id="region-label" class="panel-label">Region</p>
          <p class="panel-hint">Where new deployments run.</p>
        </div>
        <Select.Root v-model="region" :items="regions">
          <Select.Trigger class="select-trigger" aria-labelledby="region-label">
            <Select.Value class="select-value" />
            <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner
              class="select-positioner"
              :align-item-with-trigger="false"
              :side-offset="6"
            >
              <Select.Popup class="select-popup">
                <Select.List class="select-list">
                  <Select.Item
                    v-for="(label, value) in regions"
                    :key="value"
                    :value
                    class="select-item"
                  >
                    <Select.ItemText>{{ label }}</Select.ItemText>
                    <Select.ItemIndicator class="select-item-indicator">
                      <PhCheck :size="16" />
                    </Select.ItemIndicator>
                  </Select.Item>
                </Select.List>
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
      </div>

      <div class="panel-row">
        <div>
          <p id="previews-label" class="panel-label">Preview deployments</p>
          <p class="panel-hint">Build every pull request.</p>
        </div>
        <Switch.Root v-model:checked="previews" class="switch" aria-labelledby="previews-label">
          <Switch.Thumb class="switch-thumb" />
        </Switch.Root>
      </div>

      <div class="panel-footer">
        <Dialog.Root v-model:open="open">
          <Dialog.Trigger class="button" data-variant="primary">Deploy</Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop class="dialog-backdrop" />
            <Dialog.Popup class="dialog-popup">
              <div class="dialog-header">
                <Dialog.Title class="dialog-title">Deploy to production</Dialog.Title>
                <Dialog.Description class="dialog-description">
                  Runs in {{ regions[region] }}. Pick the branch to ship.
                </Dialog.Description>
              </div>
              <div class="dialog-body">
                <div class="field">
                  <p id="branch-label" class="field-label">Branch</p>
                  <Select.Root v-model="branch" :items="branches">
                    <Select.Trigger class="select-trigger" aria-labelledby="branch-label">
                      <Select.Value class="select-value" />
                      <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Positioner
                        class="select-positioner"
                        :align-item-with-trigger="false"
                        :side-offset="6"
                      >
                        <Select.Popup class="select-popup">
                          <Select.List class="select-list">
                            <Select.Item
                              v-for="(label, value) in branches"
                              :key="value"
                              :value
                              class="select-item"
                            >
                              <Select.ItemText>{{ label }}</Select.ItemText>
                              <Select.ItemIndicator class="select-item-indicator">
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
              <div class="dialog-footer">
                <button type="button" class="button" data-variant="ghost" @click="notifyTeam">
                  Notify team
                </button>
                <Dialog.Close class="button">Cancel</Dialog.Close>
                <button type="button" class="button" data-variant="primary" @click="deploy">
                  Deploy
                </button>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
    <ToastStack />
  </Toast.Provider>
</template>
