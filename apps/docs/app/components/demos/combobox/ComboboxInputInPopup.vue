<script setup lang="ts">
import { Combobox, ScrollArea } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const countries = [
  { value: 'ar', label: 'Argentina' },
  { value: 'au', label: 'Australia' },
  { value: 'br', label: 'Brazil' },
  { value: 'ca', label: 'Canada' },
  { value: 'de', label: 'Germany' },
  { value: 'es', label: 'Spain' },
  { value: 'fr', label: 'France' },
  { value: 'in', label: 'India' },
  { value: 'jp', label: 'Japan' },
  { value: 'kr', label: 'South Korea' },
  { value: 'mx', label: 'Mexico' },
  { value: 'nl', label: 'Netherlands' },
  { value: 'tr', label: 'Türkiye' },
  { value: 'uk', label: 'United Kingdom' },
  { value: 'us', label: 'United States' },
]
const country = ref<{ value: string; label: string } | null>(null)
</script>

<template>
  <Combobox.Root v-model="country" :items="countries">
    <div class="combobox-field">
      <Combobox.Label class="field-label">Country</Combobox.Label>
      <Combobox.Trigger class="combobox-trigger">
        <Combobox.Value placeholder="Select a country" />
        <Combobox.Icon class="combobox-icon"><PhCaretUpDown :size="16" /></Combobox.Icon>
      </Combobox.Trigger>
    </div>
    <Combobox.Portal>
      <Combobox.Positioner class="positioner" :side-offset="4">
        <Combobox.Popup class="popup combobox-popup">
          <Combobox.Input class="combobox-search" placeholder="Search countries" />
          <Combobox.Empty class="combobox-empty">No countries found.</Combobox.Empty>
          <ScrollArea.Root class="scroll-area combobox-scroll">
            <ScrollArea.Viewport class="scroll-area-viewport combobox-viewport">
              <Combobox.List v-slot="{ item }" class="combobox-list">
                <Combobox.Item :value="item" class="popup-item">
                  {{ item.label }}
                  <Combobox.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              </Combobox.List>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>
  <p class="demo-readout">
    Value: <output data-testid="country">{{ country?.value ?? 'null' }}</output>
  </p>
</template>
