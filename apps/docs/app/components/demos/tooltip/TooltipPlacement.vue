<script setup lang="ts">
import { Tooltip } from 'base-vui-core'

const sides = [
  { side: 'top', label: 'Top' },
  { side: 'right', label: 'Right' },
  { side: 'bottom', label: 'Bottom' },
  { side: 'left', label: 'Left' },
] as const
</script>

<template>
  <Tooltip.Provider>
    <div class="tooltip-row">
      <Tooltip.Root v-for="placement in sides" :key="placement.side">
        <Tooltip.Trigger class="button">{{ placement.label }}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner class="positioner" :side="placement.side" :side-offset="8">
            <Tooltip.Popup class="tooltip-popup">
              <Tooltip.Arrow class="tooltip-arrow" />
              Placed on the {{ placement.side }}
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  </Tooltip.Provider>
</template>
