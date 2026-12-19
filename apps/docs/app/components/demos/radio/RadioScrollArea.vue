<script setup lang="ts">
import { Radio, RadioGroup, ScrollArea } from 'base-vui-core'
import { computed, ref } from 'vue'

const timezones = [
  { value: 'Pacific/Honolulu', label: 'Honolulu', offset: 'UTC−10' },
  { value: 'America/Anchorage', label: 'Anchorage', offset: 'UTC−9' },
  { value: 'America/Los_Angeles', label: 'Los Angeles', offset: 'UTC−8' },
  { value: 'America/Denver', label: 'Denver', offset: 'UTC−7' },
  { value: 'America/Chicago', label: 'Chicago', offset: 'UTC−6' },
  { value: 'America/New_York', label: 'New York', offset: 'UTC−5' },
  { value: 'America/Sao_Paulo', label: 'São Paulo', offset: 'UTC−3' },
  { value: 'Europe/London', label: 'London', offset: 'UTC+0' },
  { value: 'Europe/Berlin', label: 'Berlin', offset: 'UTC+1' },
  { value: 'Europe/Istanbul', label: 'Istanbul', offset: 'UTC+3' },
  { value: 'Asia/Dubai', label: 'Dubai', offset: 'UTC+4' },
  { value: 'Asia/Kolkata', label: 'Mumbai', offset: 'UTC+5:30' },
  { value: 'Asia/Singapore', label: 'Singapore', offset: 'UTC+8' },
  { value: 'Asia/Tokyo', label: 'Tokyo', offset: 'UTC+9' },
  { value: 'Australia/Sydney', label: 'Sydney', offset: 'UTC+10' },
  { value: 'Pacific/Auckland', label: 'Auckland', offset: 'UTC+12' },
]
const timezone = ref('Europe/London')
const selected = computed(() => timezones.find((zone) => zone.value === timezone.value))
</script>

<template>
  <ScrollArea.Root class="scroll-area radio-scroll">
    <ScrollArea.Viewport class="scroll-area-viewport">
      <RadioGroup v-model="timezone" aria-label="Time zone" class="radio-list">
        <label v-for="zone in timezones" :key="zone.value" class="radio-option">
          <Radio.Root :value="zone.value" class="radio">
            <Radio.Indicator class="radio-indicator" />
          </Radio.Root>
          {{ zone.label }}
          <span class="radio-option-meta">{{ zone.offset }}</span>
        </label>
      </RadioGroup>
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar class="scrollbar">
      <ScrollArea.Thumb class="scrollbar-thumb" />
    </ScrollArea.Scrollbar>
  </ScrollArea.Root>
  <p class="demo-readout">
    Time zone:
    <output data-testid="timezone">{{ selected?.label }} ({{ selected?.offset }})</output>
  </p>
</template>
