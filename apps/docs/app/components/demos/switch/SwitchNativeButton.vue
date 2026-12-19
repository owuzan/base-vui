<script setup lang="ts">
import { Switch } from 'base-vui-core'
</script>

<template>
  <div class="switch-label">
    <Switch.Root id="auto-renew" native-button as="button" type="button" class="switch">
      <Switch.Thumb class="switch-thumb" />
    </Switch.Root>
    <label for="auto-renew">Renew my plan automatically</label>
  </div>
</template>
