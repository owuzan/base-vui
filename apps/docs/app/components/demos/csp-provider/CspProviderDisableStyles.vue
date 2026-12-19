<script setup lang="ts">
import { CSPProvider, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const timezones = {
  'america-los-angeles': 'Los Angeles (UTC−8)',
  'america-new-york': 'New York (UTC−5)',
  'america-sao-paulo': 'São Paulo (UTC−3)',
  'europe-london': 'London (UTC+0)',
  'europe-berlin': 'Berlin (UTC+1)',
  'europe-istanbul': 'Istanbul (UTC+3)',
  'asia-dubai': 'Dubai (UTC+4)',
  'asia-kolkata': 'Kolkata (UTC+5:30)',
  'asia-singapore': 'Singapore (UTC+8)',
  'asia-tokyo': 'Tokyo (UTC+9)',
  'australia-sydney': 'Sydney (UTC+11)',
  'pacific-auckland': 'Auckland (UTC+13)',
}
const timezone = ref('europe-berlin')
</script>

<template>
  <CSPProvider disable-style-elements>
    <Select.Root v-model="timezone" :items="timezones">
      <Select.Trigger class="csp-provider-trigger" aria-label="Time zone">
        <Select.Value />
        <Select.Icon class="csp-provider-muted"><PhCaretUpDown :size="16" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner class="positioner">
          <Select.Popup class="popup csp-provider-popup">
            <Select.Item v-for="(label, value) in timezones" :key="value" :value class="popup-item">
              <Select.ItemText>{{ label }}</Select.ItemText>
              <Select.ItemIndicator class="popup-item-indicator">
                <PhCheck :size="16" />
              </Select.ItemIndicator>
            </Select.Item>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  </CSPProvider>
  <p class="demo-readout">
    Time zone:
    <output data-testid="csp-timezone">{{ timezones[timezone as keyof typeof timezones] }}</output>
  </p>
</template>
