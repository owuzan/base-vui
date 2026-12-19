<script setup lang="ts">
import { Checkbox } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
</script>

<template>
  <label class="checkbox-label">
    <Checkbox.Root default-checked class="checkbox">
      <Checkbox.Indicator class="checkbox-indicator">
        <PhCheck :size="12" weight="bold" />
      </Checkbox.Indicator>
    </Checkbox.Root>
    Enable notifications
  </label>
</template>
