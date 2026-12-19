<script setup lang="ts">
import { Switch } from 'base-vui-core'
import { ref } from 'vue'

const payload = ref('')

function submit(event: Event) {
  const data = new FormData(event.currentTarget as HTMLFormElement)
  payload.value = Array.from(data.entries(), ([key, value]) => `${key}=${value}`).join('&')
}
</script>

<template>
  <form class="demo-form switch-form" @submit.prevent="submit">
    <label class="switch-row">
      <span class="switch-row-text">
        <span class="switch-row-title">Preview deployments</span>
        <span class="switch-row-description">Build every pull request.</span>
      </span>
      <Switch.Root name="previews" default-checked class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </label>
    <label class="switch-row">
      <span class="switch-row-text">
        <span class="switch-row-title">Build cache</span>
        <span class="switch-row-description">Reuse dependencies between builds.</span>
      </span>
      <Switch.Root name="cache" value="enabled" unchecked-value="disabled" class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </label>
    <button type="submit" class="button" data-variant="primary">Save settings</button>
    <p v-if="payload" class="demo-readout">
      Request body: <output data-testid="form-data">{{ payload }}</output>
    </p>
  </form>
</template>
