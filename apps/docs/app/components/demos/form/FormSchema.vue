<script setup lang="ts">
import { Field, Form, type FormErrors, type FormValues } from 'base-vui-core'
import { ref } from 'vue'

type Rule = (value: string) => string | null

const schema: Record<string, Rule[]> = {
  name: [(value) => (value.trim() ? null : 'Name is required.')],
  age: [
    (value) => (value.trim() && Number.isFinite(Number(value)) ? null : 'Age must be a number.'),
    (value) => (Number(value) > 0 ? null : 'Age must be a positive number.'),
  ],
}

function parse(values: FormValues) {
  const fieldErrors: FormErrors = {}
  for (const [name, rules] of Object.entries(schema)) {
    const value = String(values[name] ?? '')
    const error = rules.map((rule) => rule(value)).find(Boolean)
    if (error) fieldErrors[name] = error
  }
  return fieldErrors
}

const errors = ref<FormErrors>({})
const result = ref('')

function submit(values: FormValues) {
  errors.value = parse(values)
  result.value = Object.keys(errors.value).length ? '' : `${values.name}, ${values.age}`
}
</script>

<template>
  <Form class="demo-form form-stack" :errors :on-form-submit="submit">
    <Field.Root name="name" class="field">
      <Field.Label class="field-label">Name</Field.Label>
      <Field.Control placeholder="Enter your name" autocomplete="off" class="input" />
      <Field.Error class="field-error" />
    </Field.Root>
    <Field.Root name="age" class="field">
      <Field.Label class="field-label">Age</Field.Label>
      <Field.Control placeholder="Enter your age" inputmode="numeric" class="input" />
      <Field.Error class="field-error" />
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Submit</button>
    <p v-if="result" class="demo-readout">
      Valid: <output data-testid="schema-result">{{ result }}</output>
    </p>
  </Form>
</template>
