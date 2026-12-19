<script setup lang="ts">
import { Checkbox } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
</script>

<template>
  <div class="checkbox-label">
    <Checkbox.Root id="weekly-digest" native-button as="button" type="button" class="checkbox">
      <Checkbox.Indicator class="checkbox-indicator">
        <PhCheck :size="12" weight="bold" />
      </Checkbox.Indicator>
    </Checkbox.Root>
    <label for="weekly-digest">Send me a weekly digest</label>
  </div>
</template>
