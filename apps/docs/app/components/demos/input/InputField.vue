<script setup lang="ts">
import { Field, Form, Input } from 'base-vui-core'
import { ref } from 'vue'

const taken = ['admin', 'root', 'support']
const claimed = ref('')

function validate(value: unknown) {
  return taken.includes(String(value)) ? 'That username is already taken.' : null
}
</script>

<template>
  <Form class="demo-form" @form-submit="(values) => (claimed = String(values.username))">
    <Field.Root name="username" :validate class="field input-demo">
      <Field.Label class="field-label">Username</Field.Label>
      <Input
        required
        minlength="3"
        pattern="[a-z0-9\-]+"
        autocomplete="username"
        placeholder="ada"
        class="input"
      />
      <Field.Description class="field-description">
        Lowercase letters, numbers and dashes.
      </Field.Description>
      <Field.Error match="valueMissing" class="field-error">Choose a username.</Field.Error>
      <Field.Error match="tooShort" class="field-error">Use at least 3 characters.</Field.Error>
      <Field.Error match="patternMismatch" class="field-error">
        Only lowercase letters, numbers and dashes.
      </Field.Error>
      <Field.Error match="customError" class="field-error" />
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Claim username</button>
    <p v-if="claimed" class="demo-readout">
      Claimed <output data-testid="username">@{{ claimed }}</output>
    </p>
  </Form>
</template>
