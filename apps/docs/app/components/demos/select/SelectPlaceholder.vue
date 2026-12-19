<script setup lang="ts">
import { ScrollArea, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const regions = {
  'us-east': 'US East',
  'eu-west': 'EU West',
  'ap-south': 'Asia Pacific',
}
const region = ref<string | null>(null)
</script>

<template>
  <Select.Root v-model="region" :items="regions">
    <Select.Trigger class="select-trigger" aria-label="Region">
      <Select.Value class="select-value" placeholder="Choose a region" />
      <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Positioner class="positioner">
        <Select.Popup class="popup select-popup">
          <ScrollArea.Root class="popup-scroll">
            <Select.List as-child>
              <ScrollArea.Viewport class="popup-viewport">
                <Select.Item
                  v-for="(label, value) in regions"
                  :key="value"
                  :value
                  class="popup-item"
                >
                  <Select.ItemText>{{ label }}</Select.ItemText>
                  <Select.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Select.ItemIndicator>
                </Select.Item>
              </ScrollArea.Viewport>
            </Select.List>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>
  <p class="demo-readout">
    Value: <output data-testid="region">{{ region ?? 'null' }}</output>
  </p>
</template>
