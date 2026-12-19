<script setup lang="ts">
import { Toggle, ToggleGroup } from 'base-vui-core'
import { PhTextAlignCenter, PhTextAlignLeft, PhTextAlignRight } from '@phosphor-icons/vue'
</script>

<template>
  <ToggleGroup :default-value="['left']" class="toggle-group" aria-label="Text alignment">
    <Toggle value="left" class="toggle-group-item" data-shape="square" aria-label="Align left">
      <PhTextAlignLeft :size="18" />
    </Toggle>
    <Toggle value="center" class="toggle-group-item" data-shape="square" aria-label="Align center">
      <PhTextAlignCenter :size="18" />
    </Toggle>
    <Toggle value="right" class="toggle-group-item" data-shape="square" aria-label="Align right">
      <PhTextAlignRight :size="18" />
    </Toggle>
  </ToggleGroup>
</template>
