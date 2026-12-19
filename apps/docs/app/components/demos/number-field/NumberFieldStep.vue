<script setup lang="ts">
import { NumberField } from 'base-vui-core'
import { PhMinus, PhPlus } from '@phosphor-icons/vue'
import { ref, useId } from 'vue'

const id = useId()
const limit = ref<number | null>(100)
</script>

<template>
  <NumberField.Root
    :id
    v-model="limit"
    :min="0"
    :max="1000"
    :step="5"
    :small-step="1"
    :large-step="50"
    snap-on-step
    allow-wheel-scrub
    class="number-field"
  >
    <label :for="id" class="number-field-label">Rate limit (requests per minute)</label>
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
  <p class="demo-readout number-field-keys">
    <kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd> step by 5 · <kbd class="kbd">Shift</kbd> by 50
    · <kbd class="kbd">Alt</kbd> by 1 · <kbd class="kbd">Home</kbd> <kbd class="kbd">End</kbd> jump
    to the limits
  </p>
  <p class="demo-readout">
    Limit: <output data-testid="limit">{{ limit ?? 'none' }}</output>
  </p>
</template>
