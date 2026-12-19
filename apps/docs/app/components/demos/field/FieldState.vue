<script setup lang="ts">
import { Field } from 'base-vui-core'
import { ref } from 'vue'

const project = ref('acme-storefront')
</script>

<template>
  <Field.Root v-slot="{ dirty, touched, filled, focused }" class="field field-demo">
    <Field.Label class="field-label">Project name</Field.Label>
    <Field.Control v-model="project" autocomplete="off" class="input" />
    <Field.Description class="field-description">
      Lowercase letters, numbers and dashes.
    </Field.Description>
    <ul class="field-state" aria-label="Field state">
      <li class="badge field-state-flag" :data-on="dirty || undefined">dirty</li>
      <li class="badge field-state-flag" :data-on="touched || undefined">touched</li>
      <li class="badge field-state-flag" :data-on="filled || undefined">filled</li>
      <li class="badge field-state-flag" :data-on="focused || undefined">focused</li>
    </ul>
    <p class="demo-readout">
      Value: <output data-testid="project-name">{{ project }}</output>
    </p>
  </Field.Root>
</template>
