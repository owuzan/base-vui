<script setup lang="ts">
import { Progress } from 'base-vui-core'

const totalSteps = 5
</script>

<template>
  <div class="progress-stack">
    <Progress.Root
      :value="96"
      :max="240"
      :format="{ style: 'unit', unit: 'megabyte', maximumFractionDigits: 0 }"
      :get-aria-value-text="(formattedValue) => `${formattedValue} of 240 MB downloaded`"
      class="progress"
    >
      <Progress.Label class="progress-label">macOS 15.2 update</Progress.Label>
      <Progress.Value v-slot="{ formattedValue }" class="progress-value">
        {{ formattedValue }} of 240 MB
      </Progress.Value>
      <Progress.Track class="progress-track">
        <Progress.Indicator class="progress-indicator" />
      </Progress.Track>
    </Progress.Root>

    <Progress.Root
      :value="3"
      :min="0"
      :max="totalSteps"
      :get-aria-value-text="(_, value) => `Step ${value} of ${totalSteps}`"
      class="progress"
    >
      <Progress.Label class="progress-label">Workspace setup</Progress.Label>
      <Progress.Value v-slot="{ value }" class="progress-value">
        Step {{ value }} of {{ totalSteps }}
      </Progress.Value>
      <Progress.Track class="progress-track progress-track-steps">
        <Progress.Indicator class="progress-indicator" />
      </Progress.Track>
    </Progress.Root>
  </div>
</template>
