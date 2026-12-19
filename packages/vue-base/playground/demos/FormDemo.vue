<script setup lang="ts">
import { ref } from 'vue'
import { Field, Form, type FormErrors, type FormValues } from 'base-vui-core'

interface SignupValues extends FormValues {
  username: string
  age: string
}

const errors = ref<FormErrors>({})
const submitted = ref<FormValues | null>(null)
const loading = ref(false)

async function onFormSubmit(values: SignupValues) {
  loading.value = true
  await new Promise((resolve) => setTimeout(resolve, 500))
  loading.value = false
  if (values.username === 'taken') {
    errors.value = { username: 'This username is already taken (server)' }
    return
  }
  errors.value = {}
  submitted.value = values
}
</script>

<template>
  <section class="demo-section">
    <h3>Submit validation and server errors (try "taken")</h3>
    <Form :errors="errors" :on-form-submit="onFormSubmit">
      <Field.Root class="field" name="username">
        <Field.Label class="label">Username</Field.Label>
        <Field.Control class="control" required minlength="3" />
        <Field.Error class="error" />
      </Field.Root>
      <Field.Root
        class="field"
        name="age"
        :validate="(value) => (Number(value) < 18 ? 'You must be 18 or older' : null)"
      >
        <Field.Label class="label">Age</Field.Label>
        <Field.Control class="control" type="number" required />
        <Field.Error class="error" />
      </Field.Root>
      <button class="btn" type="submit" :disabled="loading">
        {{ loading ? 'Submitting…' : 'Submit' }}
      </button>
    </Form>
    <pre v-if="submitted">{{ submitted }}</pre>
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
