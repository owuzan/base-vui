<script setup lang="ts">
import { Dialog, NumberField } from 'base-vui-core'
import { PhArrowsHorizontal, PhMinus, PhPlus } from '@phosphor-icons/vue'
import { ref, useId } from 'vue'

const id = useId()
const open = ref(false)
const memory = ref<number | null>(512)
const applied = ref(512)

function apply() {
  if (memory.value != null) applied.value = memory.value
  open.value = false
}
</script>

<template>
  <Dialog.Root v-model:open="open" @open-change="(isOpen) => isOpen && (memory = applied)">
    <Dialog.Trigger class="button">Edit memory limit</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Memory limit</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Drag the label or use the arrow keys to adjust it.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <NumberField.Root
            :id
            v-model="memory"
            :min="128"
            :max="4096"
            :step="128"
            :format="{ style: 'unit', unit: 'megabyte' }"
            class="number-field"
          >
            <NumberField.ScrubArea class="number-field-scrub-area" :pixel-sensitivity="8">
              <label :for="id" class="number-field-label">Memory</label>
              <NumberField.ScrubAreaCursor class="number-field-scrub-cursor">
                <PhArrowsHorizontal :size="20" weight="bold" />
              </NumberField.ScrubAreaCursor>
            </NumberField.ScrubArea>
            <NumberField.Group class="number-field-group">
              <NumberField.Decrement class="number-field-button">
                <PhMinus :size="16" />
              </NumberField.Decrement>
              <NumberField.Input class="number-field-input" />
              <NumberField.Increment class="number-field-button">
                <PhPlus :size="16" />
              </NumberField.Increment>
            </NumberField.Group>
          </NumberField.Root>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <button type="button" class="button" data-variant="primary" @click="apply">Save</button>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <p class="demo-readout">
    Memory limit: <output data-testid="memory">{{ applied }} MB</output>
  </p>
</template>
