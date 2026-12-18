<script setup lang="ts">
import { Select } from '@owuzan/vue-base'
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
      <Select.Positioner class="select-positioner">
        <Select.Popup class="select-popup">
          <Select.List class="select-list">
            <Select.Item v-for="(label, value) in regions" :key="value" :value class="select-item">
              <Select.ItemText>{{ label }}</Select.ItemText>
              <Select.ItemIndicator class="select-item-indicator">
                <PhCheck :size="16" />
              </Select.ItemIndicator>
            </Select.Item>
          </Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>
  <p class="demo-readout">
    Value: <output data-testid="region">{{ region ?? 'null' }}</output>
  </p>
</template>
