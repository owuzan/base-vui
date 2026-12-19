<script setup lang="ts">
import { Switch } from 'base-vui-core'
import { ref } from 'vue'

const maintenance = ref(false)
</script>

<template>
  <div class="switch-stack">
    <label class="switch-label">
      <Switch.Root v-model:checked="maintenance" class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      Maintenance mode
    </label>
    <button type="button" class="button" data-size="sm" @click="maintenance = !maintenance">
      {{ maintenance ? 'Bring site online' : 'Take site offline' }}
    </button>
  </div>
  <p class="demo-readout">
    Maintenance mode: <output data-testid="maintenance">{{ maintenance ? 'on' : 'off' }}</output>
  </p>
</template>
