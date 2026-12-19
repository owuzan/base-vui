<script setup lang="ts">
import { Meter } from 'base-vui-core'
</script>

<template>
  <Meter.Root :value="24" class="meter">
    <Meter.Label class="meter-label">Storage used</Meter.Label>
    <Meter.Value class="meter-value" />
    <Meter.Track class="meter-track">
      <Meter.Indicator class="meter-indicator" />
    </Meter.Track>
  </Meter.Root>
</template>
