<script setup lang="ts">
import { Combobox, Dialog, Switch, type ComboboxChangeEventDetails } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const people = ['Ada Lovelace', 'Grace Hopper', 'Katherine Johnson', 'Margaret Hamilton']
const reviewer = ref<string | null>('Grace Hopper')
const closeDialog = ref(false)

function onValueChange(value: string | null, details: ComboboxChangeEventDetails) {
  if (details.reason === 'escape-key' && closeDialog.value) details.allowPropagation()
}
</script>

<template>
  <div class="customization-stack">
    <Dialog.Root>
      <Dialog.Trigger class="button">Assign reviewer</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Assign reviewer</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Escape in the field clears it. Turn on the switch to close the dialog with the same
              press.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <Combobox.Root v-model="reviewer" :items="people" @value-change="onValueChange">
              <div class="combobox-field">
                <Combobox.Label class="field-label">Reviewer</Combobox.Label>
                <Combobox.Input class="input" placeholder="Search people" />
              </div>
              <Combobox.Portal>
                <Combobox.Positioner class="positioner" :side-offset="4">
                  <Combobox.Popup class="popup combobox-popup">
                    <Combobox.Empty class="combobox-empty">No one found.</Combobox.Empty>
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
            <label class="switch-label">
              <Switch.Root v-model:checked="closeDialog" class="switch">
                <Switch.Thumb class="switch-thumb" />
              </Switch.Root>
              Escape also closes the dialog
            </label>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button" data-variant="primary">Done</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="demo-readout">
      Reviewer <output data-testid="customization-reviewer">{{ reviewer ?? 'none' }}</output>
    </p>
  </div>
</template>
