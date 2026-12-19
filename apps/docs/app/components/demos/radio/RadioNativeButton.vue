<script setup lang="ts">
import { Radio, RadioGroup } from 'base-vui-core'
import { useId } from 'vue'

const labelId = useId()
const id = useId()
const options = [
  { value: 'instant', label: 'Every message' },
  { value: 'daily', label: 'Daily digest' },
  { value: 'never', label: 'Never' },
]
</script>

<template>
  <div class="radio-group">
    <div :id="labelId" class="radio-caption">Email notifications</div>
    <RadioGroup :aria-labelledby="labelId" default-value="daily" class="radio-group">
      <div v-for="option in options" :key="option.value" class="radio-row">
        <Radio.Root
          :id="`${id}-${option.value}`"
          :value="option.value"
          as="button"
          native-button
          class="radio"
        >
          <Radio.Indicator class="radio-indicator" />
        </Radio.Root>
        <label :for="`${id}-${option.value}`" class="radio-row-label">{{ option.label }}</label>
      </div>
    </RadioGroup>
  </div>
</template>
