<script setup lang="ts">
import { Radio, RadioGroup } from 'base-vui-core'
import { PhDesktop, PhMoon, PhSun } from '@phosphor-icons/vue'
import { ref } from 'vue'

const themes = [
  { value: 'light', label: 'Light', icon: PhSun },
  { value: 'dark', label: 'Dark', icon: PhMoon },
  { value: 'system', label: 'System', icon: PhDesktop },
]
const theme = ref('system')
</script>

<template>
  <RadioGroup v-model="theme" aria-label="Theme" class="radio-segmented">
    <Radio.Root v-for="item in themes" :key="item.value" :value="item.value" class="radio-segment">
      <component :is="item.icon" :size="16" />
      {{ item.label }}
    </Radio.Root>
  </RadioGroup>
  <p class="demo-readout">
    Theme: <output data-testid="theme">{{ theme }}</output>
  </p>
</template>
