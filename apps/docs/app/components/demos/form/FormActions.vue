<script setup lang="ts">
import { Field, Form, type FormActions } from 'base-vui-core'
import { ref, useTemplateRef } from 'vue'

const form = useTemplateRef<FormActions>('form')
const saved = ref(false)
</script>

<template>
  <Form ref="form" class="demo-form form-stack" :on-form-submit="() => (saved = true)">
    <Field.Root name="email" class="field">
      <Field.Label class="field-label">Billing email</Field.Label>
      <Field.Control type="email" required placeholder="billing@acme.dev" class="input" />
      <Field.Error class="field-error" />
    </Field.Root>
    <Field.Root name="vat" class="field">
      <Field.Label class="field-label">VAT number</Field.Label>
      <Field.Control
        required
        pattern="[A-Z]{2}[0-9A-Z]{8,12}"
        placeholder="DE123456789"
        class="input"
      />
      <Field.Description class="field-description">
        Two-letter country code followed by the number.
      </Field.Description>
      <Field.Error class="field-error" match="valueMissing">Enter a VAT number.</Field.Error>
      <Field.Error class="field-error" match="patternMismatch">
        This does not look like a VAT number.
      </Field.Error>
    </Field.Root>
    <div class="form-actions">
      <button type="button" class="button" @click="form?.validate('email')">Check email</button>
      <button type="button" class="button" @click="form?.validate()">Check all</button>
      <button type="submit" class="button" data-variant="primary">Save</button>
    </div>
    <p v-if="saved" class="demo-readout">
      <output data-testid="billing">Billing details saved</output>
    </p>
  </Form>
</template>
