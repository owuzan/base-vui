<script setup lang="ts">
import { ref } from 'vue'
import { Field, type FieldRootActions } from 'base-vui-core'

const nameless = ref<FieldRootActions | null>(null)

const username = ref('')
const validateUsername = (value: unknown) =>
  String(value).includes(' ') ? 'Username cannot contain spaces' : null
const validateAsync = async (value: unknown) => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return value === 'admin' ? 'This name is taken' : null
}
</script>

<template>
  <section class="demo-section">
    <h3>onBlur validation with native constraints</h3>
    <Field.Root class="field" validation-mode="onBlur">
      <Field.Label class="label">Email</Field.Label>
      <Field.Control class="control" type="email" required placeholder="you@example.com" />
      <Field.Description class="description"
        >Validated when the field loses focus.</Field.Description
      >
      <Field.Error class="error" match="valueMissing">Please enter an email.</Field.Error>
      <Field.Error class="error" match="typeMismatch">That is not an email address.</Field.Error>
    </Field.Root>
  </section>
  <section class="demo-section">
    <h3>onChange with custom validate and debounce</h3>
    <Field.Root
      class="field"
      validation-mode="onChange"
      :validation-debounce-time="300"
      :validate="validateUsername"
    >
      <Field.Label class="label">Username</Field.Label>
      <Field.Control v-model="username" class="control" />
      <Field.Error class="error" />
      <Field.Validity v-slot="{ validity, value, transitionStatus }">
        <span class="description">
          valid: {{ String(validity.valid) }}, value: "{{ value }}", transition:
          {{ transitionStatus ?? 'none' }}
        </span>
      </Field.Validity>
    </Field.Root>
  </section>
  <section class="demo-section">
    <h3>Async validation (try "admin")</h3>
    <Field.Root class="field" validation-mode="onChange" :validate="validateAsync">
      <Field.Label class="label">Display name</Field.Label>
      <Field.Control class="control" />
      <Field.Error class="error" />
    </Field.Root>
  </section>
  <section class="demo-section">
    <h3>Field.Root without name: the control's name is used, validate() via template ref</h3>
    <Field.Root ref="nameless" class="field" :validate="validateUsername">
      <Field.Label class="label">Nickname (name="nick" on the control)</Field.Label>
      <Field.Control class="control" name="nick" default-value="has space" />
      <Field.Error class="error" />
      <button type="button" class="btn" @click="nameless?.validate()">Validate</button>
    </Field.Root>
  </section>
  <section class="demo-section">
    <h3>Disabled</h3>
    <Field.Root class="field" disabled>
      <Field.Label class="label">Disabled field</Field.Label>
      <Field.Control class="control" default-value="Read only" />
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
