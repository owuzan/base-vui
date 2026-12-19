<script setup lang="ts">
import { Meter } from 'base-vui-core'

const currency = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const
const gigabytes = { style: 'unit', unit: 'gigabyte', maximumFractionDigits: 1 } as const
</script>

<template>
  <div class="meter-list">
    <Meter.Root :value="31250" :max="50000" class="meter">
      <Meter.Label class="meter-label">API requests</Meter.Label>
      <Meter.Value class="meter-value" />
      <Meter.Track class="meter-track">
        <Meter.Indicator class="meter-indicator" />
      </Meter.Track>
    </Meter.Root>

    <Meter.Root :value="1240" :max="2000" :format="currency" locale="en-US" class="meter">
      <Meter.Label class="meter-label">Monthly spend</Meter.Label>
      <Meter.Value v-slot="{ formattedValue }" class="meter-value">
        {{ formattedValue }} of $2,000
      </Meter.Value>
      <Meter.Track class="meter-track">
        <Meter.Indicator class="meter-indicator" />
      </Meter.Track>
    </Meter.Root>

    <Meter.Root :value="312.5" :max="1000" :format="gigabytes" locale="de-DE" class="meter">
      <Meter.Label class="meter-label">Bandwidth</Meter.Label>
      <Meter.Value class="meter-value" />
      <Meter.Track class="meter-track">
        <Meter.Indicator class="meter-indicator" />
      </Meter.Track>
    </Meter.Root>
  </div>
</template>
