<script setup lang="ts">
import { Progress } from 'base-vui-core'
</script>

<template>
  <Progress.Root :value="64" class="progress">
    <Progress.Label class="progress-label">Export data</Progress.Label>
    <Progress.Value class="progress-value" />
    <Progress.Track class="progress-track">
      <Progress.Indicator class="progress-indicator" />
    </Progress.Track>
  </Progress.Root>
</template>
