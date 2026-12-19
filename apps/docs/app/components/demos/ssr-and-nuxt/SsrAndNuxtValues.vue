<script setup lang="ts">
import { Meter, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const regions = {
  'us-east': 'US East',
  'eu-west': 'EU West',
  'ap-south': 'Asia Pacific',
}
const region = ref('eu-west')
const gigabytes = { style: 'unit', unit: 'gigabyte', maximumFractionDigits: 1 } as const
</script>

<template>
  <div class="ssr-and-nuxt-values">
    <Select.Root v-model="region" :items="regions">
      <Select.Trigger class="select-trigger" aria-label="Region">
        <Select.Value class="select-value" />
        <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner class="positioner">
          <Select.Popup class="popup select-popup">
            <Select.List class="select-list">
              <Select.Item v-for="(label, value) in regions" :key="value" :value class="popup-item">
                <Select.ItemText>{{ label }}</Select.ItemText>
                <Select.ItemIndicator class="popup-item-indicator">
                  <PhCheck :size="16" />
                </Select.ItemIndicator>
              </Select.Item>
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>

    <Meter.Root :value="1843.6" :max="5000" :format="gigabytes" locale="en-US" class="meter">
      <Meter.Label class="meter-label">Storage used</Meter.Label>
      <Meter.Value v-slot="{ formattedValue }" class="meter-value">
        {{ formattedValue }} of 5,000 GB
      </Meter.Value>
      <Meter.Track class="meter-track">
        <Meter.Indicator class="meter-indicator" />
      </Meter.Track>
    </Meter.Root>
  </div>
</template>
