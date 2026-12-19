<script setup lang="ts">
import { Switch, Toggle, ToggleGroup } from 'base-vui-core'
import { ref } from 'vue'

const automatic = ref(false)
const quality = ref(['1080p'])
</script>

<template>
  <div class="toggle-group-stack">
    <ToggleGroup
      v-model="quality"
      :disabled="automatic"
      class="toggle-group"
      aria-label="Video quality"
    >
      <Toggle value="720p" class="toggle-group-item">720p</Toggle>
      <Toggle value="1080p" class="toggle-group-item">1080p</Toggle>
      <Toggle value="1440p" class="toggle-group-item">1440p</Toggle>
      <Toggle value="2160p" class="toggle-group-item" disabled>
        4K
        <span class="toggle-group-item-badge">Pro</span>
      </Toggle>
    </ToggleGroup>
    <div class="toggle-group-switch">
      <Switch.Root
        v-model:checked="automatic"
        class="switch"
        aria-labelledby="toggle-group-auto-label"
      >
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      <span id="toggle-group-auto-label">Adjust quality automatically</span>
    </div>
  </div>
</template>
