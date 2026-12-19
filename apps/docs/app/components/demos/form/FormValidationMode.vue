<script setup lang="ts">
import { Field, Form, type FormValues } from 'base-vui-core'
import { ref } from 'vue'

const taken = ['admin', 'root', 'support']
const created = ref('')

async function checkUsername(value: unknown) {
  const username = String(value)
  if (username.length < 3) return 'Use at least 3 characters.'
  if (!/^[a-z0-9-]+$/.test(username)) return 'Use lowercase letters, numbers and dashes.'
  await new Promise((resolve) => setTimeout(resolve, 300))
  return taken.includes(username) ? `@${username} is already taken.` : null
}

function checkPassword(value: unknown) {
  const password = String(value)
  const errors: string[] = []
  if (password.length < 8) errors.push('At least 8 characters.')
  if (!/\d/.test(password)) errors.push('At least one number.')
  return errors
}

function checkConfirmation(value: unknown, values: FormValues) {
  return value === values.password ? null : 'Passwords do not match.'
}
</script>

<template>
  <Form
    class="demo-form form-stack"
    validation-mode="onChange"
    :on-form-submit="(values: { username: string }) => (created = `@${values.username}`)"
  >
    <Field.Root
      name="username"
      class="field"
      :validate="checkUsername"
      :validation-debounce-time="300"
    >
      <Field.Label class="field-label">Username</Field.Label>
      <Field.Control required autocomplete="off" spellcheck="false" class="input" />
      <Field.Error class="field-error" />
    </Field.Root>
    <Field.Root name="password" class="field" :validate="checkPassword">
      <Field.Label class="field-label">Password</Field.Label>
      <Field.Control type="password" required autocomplete="new-password" class="input" />
      <Field.Error v-slot="{ errors }" class="field-error">
        <ul class="form-error-list">
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </Field.Error>
    </Field.Root>
    <Field.Root name="confirm" class="field" :validate="checkConfirmation" validation-mode="onBlur">
      <Field.Label class="field-label">Confirm password</Field.Label>
      <Field.Control type="password" required autocomplete="new-password" class="input" />
      <Field.Error class="field-error" />
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Create account</button>
    <p v-if="created" class="demo-readout">
      Created: <output data-testid="account">{{ created }}</output>
    </p>
  </Form>
</template>
