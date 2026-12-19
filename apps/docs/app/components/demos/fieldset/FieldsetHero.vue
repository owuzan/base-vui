<script setup lang="ts">
import { Field, Fieldset } from 'base-vui-core'
</script>

<template>
  <Fieldset.Root class="fieldset-root">
    <Fieldset.Legend class="fieldset-legend">Billing details</Fieldset.Legend>
    <Field.Root class="field">
      <Field.Label class="field-label">Company</Field.Label>
      <Field.Control placeholder="Acme Inc." autocomplete="organization" class="input" />
    </Field.Root>
    <Field.Root class="field">
      <Field.Label class="field-label">Tax ID</Field.Label>
      <Field.Control placeholder="DE123456789" class="input" />
      <Field.Description class="field-description">
        Shown on every invoice. Leave it empty for personal accounts.
      </Field.Description>
    </Field.Root>
  </Fieldset.Root>
</template>
