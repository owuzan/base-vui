<script setup lang="ts">
import { Tooltip } from 'base-vui-core'

const triggers = [
  { label: 'Instant', delay: 0, closeDelay: 0 },
  { label: 'Default', delay: undefined, closeDelay: undefined },
  { label: 'Patient', delay: 1200, closeDelay: 400 },
]
</script>

<template>
  <div class="tooltip-row">
    <Tooltip.Root v-for="trigger in triggers" :key="trigger.label">
      <Tooltip.Trigger class="button" :delay="trigger.delay" :close-delay="trigger.closeDelay">
        {{ trigger.label }}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner class="positioner" :side-offset="8">
          <Tooltip.Popup class="tooltip-popup">
            <Tooltip.Arrow class="tooltip-arrow" />
            Opens after {{ trigger.delay ?? 600 }} ms, closes after {{ trigger.closeDelay ?? 0 }} ms
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  </div>
</template>
