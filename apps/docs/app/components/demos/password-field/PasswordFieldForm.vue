<script setup lang="ts">
import { Field, Form, PasswordField } from 'base-vui-core'
import { PhEye, PhEyeSlash } from '@phosphor-icons/vue'
import { ref } from 'vue'

const signedIn = ref('')
const lastChange = ref('')
</script>

<template>
  <Form class="demo-form" @form-submit="(values) => (signedIn = String(values.email))">
    <Field.Root name="email" class="field password-field">
      <Field.Label class="field-label">Email</Field.Label>
      <Field.Control
        type="email"
        required
        autocomplete="username"
        placeholder="you@example.com"
        class="input"
      />
      <Field.Error class="field-error" match="valueMissing">Enter your email.</Field.Error>
      <Field.Error class="field-error" match="typeMismatch">Enter a valid email.</Field.Error>
    </Field.Root>
    <Field.Root name="password" class="field password-field">
      <Field.Label class="field-label">Password</Field.Label>
      <PasswordField.Root @revealed-change="(_, details) => (lastChange = details.reason)">
        <PasswordField.Group class="input-group">
          <PasswordField.Input
            class="input-group-control password-field-input"
            required
            minlength="8"
          />
          <PasswordField.Toggle class="input-group-action" aria-label="Show password">
            <PasswordField.ToggleIndicator match="off" class="password-field-indicator">
              <PhEyeSlash :size="18" />
            </PasswordField.ToggleIndicator>
            <PasswordField.ToggleIndicator match="on" class="password-field-indicator">
              <PhEye :size="18" />
            </PasswordField.ToggleIndicator>
          </PasswordField.Toggle>
        </PasswordField.Group>
      </PasswordField.Root>
      <Field.Error class="field-error" match="valueMissing">Enter your password.</Field.Error>
      <Field.Error class="field-error" match="tooShort">
        Passwords are at least 8 characters.
      </Field.Error>
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Sign in</button>
    <p v-if="lastChange" class="demo-readout">
      Last visibility change: <output data-testid="reason">{{ lastChange }}</output>
    </p>
    <p v-if="signedIn" class="demo-readout">
      Signed in as <output data-testid="signed-in">{{ signedIn }}</output>
    </p>
  </Form>
</template>
