<script setup lang="ts">
import { Progress } from 'base-vui-core'
</script>

<template>
  <Progress.Root :value="null" class="progress">
    <Progress.Label class="progress-label">Waiting for a build runner</Progress.Label>
    <Progress.Value v-slot="{ status }" class="progress-value">
      {{ status === 'indeterminate' ? 'Queued' : '' }}
    </Progress.Value>
    <Progress.Track class="progress-track">
      <Progress.Indicator class="progress-indicator" />
    </Progress.Track>
  </Progress.Root>
</template>
