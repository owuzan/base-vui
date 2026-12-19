<script setup lang="ts">
import { NumberField } from 'base-vui-core'
import { PhMinus, PhPlus } from '@phosphor-icons/vue'
import { ref } from 'vue'

const seats = ref<number | null>(5)
const billed = ref<number | null>(5)
</script>

<template>
  <NumberField.Root
    v-model="seats"
    :min="1"
    :max="50"
    class="number-field"
    @value-committed="(value) => (billed = value)"
  >
    <NumberField.Group class="number-field-group">
      <NumberField.Decrement class="number-field-button">
        <PhMinus :size="16" />
      </NumberField.Decrement>
      <NumberField.Input class="number-field-input" aria-label="Seats" />
      <NumberField.Increment class="number-field-button">
        <PhPlus :size="16" />
      </NumberField.Increment>
    </NumberField.Group>
  </NumberField.Root>
  <p class="demo-readout">
    Seats: <output data-testid="seats">{{ seats ?? 'none' }}</output> · Billed for:
    <output data-testid="billed">{{ billed ?? 'none' }}</output>
  </p>
</template>
