<script setup lang="ts">
import { Radio, RadioGroup } from 'base-vui-core'
import { useId } from 'vue'

const shippingId = useId()
const regionId = useId()
const speeds = [
  { value: 'standard', label: 'Standard, 3–5 days' },
  { value: 'express', label: 'Express, 1–2 days' },
  { value: 'same-day', label: 'Same day (unavailable)', disabled: true },
]
const regions = [
  { value: 'eu', label: 'Europe' },
  { value: 'us', label: 'United States' },
  { value: 'apac', label: 'Asia Pacific' },
]
</script>

<template>
  <div class="radio-columns">
    <div class="radio-group">
      <div :id="shippingId" class="radio-caption">Shipping</div>
      <RadioGroup :aria-labelledby="shippingId" default-value="standard" class="radio-group">
        <label v-for="speed in speeds" :key="speed.value" class="radio-label">
          <Radio.Root :value="speed.value" :disabled="speed.disabled" class="radio">
            <Radio.Indicator class="radio-indicator" />
          </Radio.Root>
          {{ speed.label }}
        </label>
      </RadioGroup>
    </div>
    <div class="radio-group">
      <div :id="regionId" class="radio-caption">Data region</div>
      <RadioGroup :aria-labelledby="regionId" default-value="eu" read-only class="radio-group">
        <label v-for="region in regions" :key="region.value" class="radio-label">
          <Radio.Root :value="region.value" class="radio">
            <Radio.Indicator class="radio-indicator" />
          </Radio.Root>
          {{ region.label }}
        </label>
      </RadioGroup>
    </div>
  </div>
</template>
