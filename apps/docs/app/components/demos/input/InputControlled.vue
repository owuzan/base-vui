<script setup lang="ts">
import { Input } from 'base-vui-core'
import { computed, ref } from 'vue'

const name = ref('Marketing Site')
const slug = computed(() =>
  name.value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, ''),
)
</script>

<template>
  <div class="input-demo input-stack">
    <label class="field">
      <span class="field-label">Project name</span>
      <Input v-model="name" maxlength="40" class="input" />
    </label>
    <p class="input-preview">
      <span class="input-preview-host">acme.dev/</span>
      <output data-testid="project-slug">{{ slug || 'untitled' }}</output>
    </p>
  </div>
</template>
