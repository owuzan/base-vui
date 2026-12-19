<script setup lang="ts">
import { Field } from 'base-vui-core'
</script>

<template>
  <Field.Root validation-mode="onBlur" class="field field-demo">
    <Field.Label class="field-label">Email</Field.Label>
    <Field.Control type="email" required placeholder="you@example.com" class="input" />
    <Field.Description class="field-description">
      We send the receipt for each deployment here.
    </Field.Description>
    <Field.Error match="valueMissing" class="field-error">Enter an email address.</Field.Error>
    <Field.Error match="typeMismatch" class="field-error">
      That doesn't look like an email address.
    </Field.Error>
  </Field.Root>
</template>
