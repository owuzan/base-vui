<script setup lang="ts">
import { ref } from 'vue'
import { Field, Fieldset } from 'base-vui-core'

const disabled = ref(false)
</script>

<template>
  <section class="demo-section">
    <h3>Billing details</h3>
    <label><input v-model="disabled" type="checkbox" /> Disable fieldset</label>
    <Fieldset.Root class="fieldset" :disabled="disabled">
      <Fieldset.Legend class="legend">Billing details</Fieldset.Legend>
      <Field.Root class="field">
        <Field.Label class="label">Company</Field.Label>
        <Field.Control class="control" placeholder="Enter company name" />
      </Field.Root>
      <Field.Root class="field">
        <Field.Label class="label">Tax ID</Field.Label>
        <Field.Control class="control" placeholder="Enter fiscal number" />
      </Field.Root>
    </Fieldset.Root>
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
.fieldset {
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  padding: 16px;
  margin: 12px 0 0;
}
.fieldset[data-disabled] .legend {
  color: #999;
}
.legend {
  font-weight: 600;
  margin-bottom: 12px;
}
</style>
