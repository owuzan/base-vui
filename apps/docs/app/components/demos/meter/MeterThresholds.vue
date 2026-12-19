<script setup lang="ts">
import { Meter } from 'base-vui-core'

const quotas = [
  { name: 'CPU', value: 38 },
  { name: 'Memory', value: 78 },
  { name: 'Disk', value: 94 },
]

function level(value: number) {
  if (value >= 90) return 'danger'
  if (value >= 75) return 'warning'
  return 'normal'
}
</script>

<template>
  <div class="meter-list">
    <Meter.Root
      v-for="quota in quotas"
      :key="quota.name"
      :value="quota.value"
      :get-aria-value-text="(formatted, value) => `${formatted}, ${level(value)}`"
      class="meter"
    >
      <Meter.Label class="meter-label">{{ quota.name }}</Meter.Label>
      <Meter.Value class="meter-value" />
      <Meter.Track class="meter-track">
        <Meter.Indicator :data-level="level(quota.value)" class="meter-indicator" />
      </Meter.Track>
    </Meter.Root>
  </div>
</template>
