<script setup lang="ts">
import { Combobox, Dialog } from 'base-vui-core'
import { PhCheck, PhX } from '@phosphor-icons/vue'
import { ref } from 'vue'

const labels = [
  'bug',
  'documentation',
  'enhancement',
  'good first issue',
  'help wanted',
  'question',
]
const issueLabels = ref<string[]>(['bug'])
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Edit labels</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Edit labels</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Labels help people find and triage this issue.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <Combobox.Root v-model="issueLabels" :items="labels" multiple>
            <Combobox.Chips class="combobox-chips">
              <Combobox.Value v-slot="{ value }">
                <Combobox.Chip v-for="label in value" :key="label" class="combobox-chip">
                  {{ label }}
                  <Combobox.ChipRemove class="combobox-chip-remove" :aria-label="`Remove ${label}`">
                    <PhX :size="12" />
                  </Combobox.ChipRemove>
                </Combobox.Chip>
              </Combobox.Value>
              <Combobox.Input
                class="combobox-input"
                aria-label="Labels"
                placeholder="Add a label"
              />
            </Combobox.Chips>
            <Combobox.Portal>
              <Combobox.Positioner class="positioner" :side-offset="4">
                <Combobox.Popup class="popup combobox-popup">
                  <Combobox.Empty class="combobox-empty">No labels found.</Combobox.Empty>
                  <Combobox.List v-slot="{ item }" class="combobox-list">
                    <Combobox.Item :value="item" class="popup-item">
                      {{ item }}
                      <Combobox.ItemIndicator class="popup-item-indicator">
                        <PhCheck :size="16" />
                      </Combobox.ItemIndicator>
                    </Combobox.Item>
                  </Combobox.List>
                </Combobox.Popup>
              </Combobox.Positioner>
            </Combobox.Portal>
          </Combobox.Root>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <Dialog.Close class="button" data-variant="primary">Save</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <p class="demo-readout">
    Labels: <output data-testid="issue-labels">{{ issueLabels.join(', ') || 'none' }}</output>
  </p>
</template>
