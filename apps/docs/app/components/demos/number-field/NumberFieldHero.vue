<script setup lang="ts">
import { NumberField } from 'base-vui-core'
import { PhArrowsHorizontal, PhMinus, PhPlus } from '@phosphor-icons/vue'
import { useId } from 'vue'

const id = useId()
</script>

<template>
  <NumberField.Root :id :default-value="100" class="number-field">
    <NumberField.ScrubArea class="number-field-scrub-area">
      <label :for="id" class="number-field-label">Amount</label>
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
</template>
