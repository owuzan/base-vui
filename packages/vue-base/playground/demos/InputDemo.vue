<script setup lang="ts">
import { ref } from 'vue'
import { Field, Input } from 'base-vui-core'

const name = ref('')
</script>

<template>
  <section class="demo-section">
    <h3>Standalone</h3>
    <div class="field">
      <Input v-model="name" class="control" aria-label="Name" placeholder="Your name" />
      <span class="description">Value: "{{ name }}"</span>
      <Input class="control" aria-label="Disabled" placeholder="Disabled" disabled />
    </div>
  </section>
  <section class="demo-section">
    <h3>Inside a Field</h3>
    <Field.Root class="field" validation-mode="onBlur">
      <Field.Label class="label">City</Field.Label>
      <Input class="control" required placeholder="Required" />
      <Field.Error class="error" />
    </Field.Root>
  </section>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 320px;
  margin-bottom: 16px;
}
.label {
  font-size: 14px;
  font-weight: 500;
}
.control {
  height: 34px;
  padding: 0 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  font: inherit;
}
.control[data-focused] {
  outline: 2px solid #6366f1;
  outline-offset: 1px;
}
.control[data-invalid] {
  border-color: #dc2626;
}
.control[data-valid] {
  border-color: #16a34a;
}
.control[data-disabled] {
  opacity: 0.5;
}
.description {
  margin: 0;
  font-size: 13px;
  color: #666;
}
.error {
  font-size: 13px;
  color: #dc2626;
  transition: opacity 150ms;
}
.error[data-starting-style],
.error[data-ending-style] {
  opacity: 0;
}
.btn {
  height: 34px;
  padding: 0 14px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
</style>
