<script setup lang="ts">
import { Checkbox, Field, Form } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const submitted = ref('')
</script>

<template>
  <Form
    class="demo-form checkbox-form"
    @form-submit="(values) => (submitted = `terms: ${values.terms}, updates: ${values.updates}`)"
  >
    <Field.Root name="terms" class="checkbox-field">
      <Checkbox.Root required class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <Field.Label class="checkbox-field-label">I accept the terms of service</Field.Label>
      <Field.Error class="field-error checkbox-field-message" match="valueMissing">
        Accept the terms to create an account.
      </Field.Error>
    </Field.Root>
    <Field.Root name="updates" class="checkbox-field">
      <Checkbox.Root class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <Field.Label class="checkbox-field-label">Product updates</Field.Label>
      <Field.Description class="field-description checkbox-field-message">
        One email a month about new features.
      </Field.Description>
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Create account</button>
    <p v-if="submitted" class="demo-readout">
      Submitted: <output data-testid="signup">{{ submitted }}</output>
    </p>
  </Form>
</template>
