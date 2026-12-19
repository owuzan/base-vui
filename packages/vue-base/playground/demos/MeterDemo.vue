<script setup lang="ts">
import { ref } from 'vue'
import { Meter } from 'base-vui-core'

const value = ref(24)
const gb = { style: 'unit', unit: 'gigabyte' } as const
</script>

<template>
  <section class="demo-section">
    <h3>Storage</h3>
    <Meter.Root :value="value" class="meter">
      <div class="header">
        <Meter.Label>Storage used</Meter.Label>
        <Meter.Value />
      </div>
      <Meter.Track class="track"><Meter.Indicator class="indicator" /></Meter.Track>
    </Meter.Root>
    <input v-model.number="value" type="range" min="0" max="100" aria-label="Value" />
  </section>
  <section class="demo-section">
    <h3>Custom format and range</h3>
    <Meter.Root :value="value / 4" :max="25" :format="gb" class="meter">
      <div class="header">
        <Meter.Label>Disk</Meter.Label>
        <Meter.Value v-slot="{ formattedValue }">{{ formattedValue }} of 25 GB</Meter.Value>
      </div>
      <Meter.Track class="track"><Meter.Indicator class="indicator" /></Meter.Track>
    </Meter.Root>
  </section>
  <section class="demo-section">
    <h3>Offset range, clamped</h3>
    <Meter.Root :value="value * 3" :min="100" :max="200" class="meter">
      <div class="header">
        <Meter.Label>Temperature (100–200, value × 3)</Meter.Label>
        <Meter.Value />
      </div>
      <Meter.Track class="track"><Meter.Indicator class="indicator" /></Meter.Track>
    </Meter.Root>
  </section>
</template>

<style scoped>
.meter {
  width: 240px;
  display: grid;
  gap: 6px;
}
.header {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}
.track {
  position: relative;
  height: 8px;
  overflow: hidden;
  border-radius: 4px;
  background: #e5e7eb;
}
.indicator {
  position: absolute;
  background: #6366f1;
  transition: width 200ms;
}
</style>
