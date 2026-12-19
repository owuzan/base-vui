<script setup lang="ts">
import { NumberField } from 'base-vui-core'
import { PhMinus, PhPlus } from '@phosphor-icons/vue'
import { useId } from 'vue'

const fields = [
  {
    id: useId(),
    label: 'Monthly budget',
    value: 1250,
    step: 50,
    locale: 'en-US',
    format: { style: 'currency', currency: 'USD' },
  },
  {
    id: useId(),
    label: 'Price (German locale)',
    value: 19.9,
    step: 0.1,
    locale: 'de-DE',
    format: { style: 'currency', currency: 'EUR' },
  },
  {
    id: useId(),
    label: 'Discount',
    value: 0.15,
    step: 0.05,
    locale: 'en-US',
    format: { style: 'percent' },
  },
  {
    id: useId(),
    label: 'Storage',
    value: 250,
    step: 10,
    locale: 'en-US',
    format: { style: 'unit', unit: 'gigabyte' },
  },
] satisfies {
  id: string
  label: string
  value: number
  step: number
  locale: string
  format: Intl.NumberFormatOptions
}[]
</script>

<template>
  <div class="number-field-row">
    <NumberField.Root
      v-for="field in fields"
      :id="field.id"
      :key="field.id"
      :default-value="field.value"
      :step="field.step"
      :min="0"
      :locale="field.locale"
      :format="field.format"
      class="number-field"
    >
      <label :for="field.id" class="number-field-label">{{ field.label }}</label>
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
