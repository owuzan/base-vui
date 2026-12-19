<script setup lang="ts">
import { Listbox, ScrollArea } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'

const timezones = [
  { id: 'Pacific/Honolulu', city: 'Honolulu', offset: 'UTC−10' },
  { id: 'America/Anchorage', city: 'Anchorage', offset: 'UTC−9' },
  { id: 'America/Los_Angeles', city: 'Los Angeles', offset: 'UTC−8' },
  { id: 'America/Denver', city: 'Denver', offset: 'UTC−7' },
  { id: 'America/Chicago', city: 'Chicago', offset: 'UTC−6' },
  { id: 'America/New_York', city: 'New York', offset: 'UTC−5' },
  { id: 'America/Sao_Paulo', city: 'São Paulo', offset: 'UTC−3' },
  { id: 'Atlantic/Azores', city: 'Azores', offset: 'UTC−1' },
  { id: 'Europe/London', city: 'London', offset: 'UTC+0' },
  { id: 'Europe/Berlin', city: 'Berlin', offset: 'UTC+1' },
  { id: 'Europe/Athens', city: 'Athens', offset: 'UTC+2' },
  { id: 'Europe/Istanbul', city: 'Istanbul', offset: 'UTC+3' },
  { id: 'Asia/Dubai', city: 'Dubai', offset: 'UTC+4' },
  { id: 'Asia/Karachi', city: 'Karachi', offset: 'UTC+5' },
  { id: 'Asia/Kolkata', city: 'Mumbai', offset: 'UTC+5:30' },
  { id: 'Asia/Dhaka', city: 'Dhaka', offset: 'UTC+6' },
  { id: 'Asia/Bangkok', city: 'Bangkok', offset: 'UTC+7' },
  { id: 'Asia/Singapore', city: 'Singapore', offset: 'UTC+8' },
  { id: 'Asia/Tokyo', city: 'Tokyo', offset: 'UTC+9' },
  { id: 'Australia/Sydney', city: 'Sydney', offset: 'UTC+10' },
  { id: 'Pacific/Noumea', city: 'Nouméa', offset: 'UTC+11' },
  { id: 'Pacific/Auckland', city: 'Auckland', offset: 'UTC+12' },
]
</script>

<template>
  <Listbox.Root default-value="America/New_York">
    <div class="listbox">
      <Listbox.Label class="listbox-label">Time zone</Listbox.Label>
      <ScrollArea.Root class="scroll-area listbox-scroll">
        <ScrollArea.Viewport class="scroll-area-viewport listbox-viewport" tabindex="-1">
          <Listbox.List class="listbox-list">
            <Listbox.Item
              v-for="zone in timezones"
              :key="zone.id"
              :value="zone.id"
              :label="zone.city"
              class="listbox-item"
            >
              <span class="listbox-item-title">{{ zone.city }}</span>
              <span class="listbox-item-trailing">{{ zone.offset }}</span>
              <Listbox.ItemIndicator class="listbox-item-indicator">
                <PhCheck :size="16" />
              </Listbox.ItemIndicator>
            </Listbox.Item>
          </Listbox.List>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar class="scrollbar">
          <ScrollArea.Thumb class="scrollbar-thumb" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </div>
  </Listbox.Root>
</template>
