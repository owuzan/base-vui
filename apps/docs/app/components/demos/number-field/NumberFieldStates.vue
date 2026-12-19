<script setup lang="ts">
import { NumberField } from 'base-vui-core'
import { PhMinus, PhPlus } from '@phosphor-icons/vue'
import { useId } from 'vue'

const readOnlyId = useId()
const disabledId = useId()
</script>

<template>
  <div class="number-field-row">
    <NumberField.Root :id="readOnlyId" :default-value="8" read-only class="number-field">
      <label :for="readOnlyId" class="number-field-label">vCPUs on your plan</label>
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
    <NumberField.Root :id="disabledId" :default-value="3" disabled class="number-field">
      <label :for="disabledId" class="number-field-label">Replicas</label>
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
</template>
