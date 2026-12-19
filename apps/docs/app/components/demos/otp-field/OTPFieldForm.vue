<script setup lang="ts">
import { Field, Form, OTPField, type FormErrors } from 'base-vui-core'
import { ref } from 'vue'

const errors = ref<FormErrors>({})
const submitted = ref('')

function confirm(values: Record<string, unknown>) {
  const code = String(values.code)
  if (code !== '135790') {
    errors.value = { code: 'This code has expired. Request a new one.' }
    return
  }
  errors.value = {}
  submitted.value = code
}
</script>

<template>
  <Form :errors class="demo-form" @form-submit="confirm">
    <Field.Root name="code" class="field">
      <Field.Label class="field-label">Confirmation code</Field.Label>
      <OTPField.Root :length="6" required auto-submit class="otp-field" @value-change="errors = {}">
        <OTPField.Input class="otp-field-input" />
        <OTPField.Input
          v-for="n in 5"
          :key="n"
          class="otp-field-input"
          :aria-label="`Character ${n + 1} of 6`"
        />
      </OTPField.Root>
      <Field.Description class="field-description">
        The form submits once the last digit is in. Try 135790.
      </Field.Description>
      <Field.Error class="field-error" match="valueMissing"
        >Enter the code to continue.</Field.Error
      >
      <Field.Error class="field-error" match="patternMismatch">Enter all 6 digits.</Field.Error>
      <Field.Error v-if="errors.code" class="field-error" />
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Confirm</button>
    <p v-if="submitted" class="demo-readout">
      Confirmed: <output data-testid="confirmed-code">{{ submitted }}</output>
    </p>
  </Form>
</template>
