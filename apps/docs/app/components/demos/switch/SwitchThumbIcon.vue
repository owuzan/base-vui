<script setup lang="ts">
import { Switch } from 'base-vui-core'
import { PhMoon, PhSun } from '@phosphor-icons/vue'
import { ref } from 'vue'

const dark = ref(false)
</script>

<template>
  <label class="switch-label">
    <Switch.Root v-model:checked="dark" class="switch-icon">
      <Switch.Thumb v-slot="{ checked }" class="switch-icon-thumb">
        <PhMoon v-if="checked" :size="12" weight="fill" />
        <PhSun v-else :size="12" weight="fill" />
      </Switch.Thumb>
    </Switch.Root>
    Dark editor theme
  </label>
  <p class="demo-readout">
    Theme: <output data-testid="editor-theme">{{ dark ? 'dark' : 'light' }}</output>
  </p>
</template>
