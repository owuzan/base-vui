<script setup lang="ts">
import { Field, Form, Switch } from 'base-vui-core'
import { ref } from 'vue'

const submitted = ref('')
</script>

<template>
  <Form
    class="demo-form switch-form"
    @form-submit="(values) => (submitted = `sso: ${values.sso}, digest: ${values.digest}`)"
  >
    <Field.Root name="sso" class="switch-field">
      <Field.Label class="switch-field-label">Enforce single sign-on</Field.Label>
      <Switch.Root required class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      <Field.Error class="field-error switch-field-message" match="valueMissing">
        Your security policy requires single sign-on.
      </Field.Error>
    </Field.Root>
    <Field.Root name="digest" class="switch-field">
      <Field.Label class="switch-field-label">Weekly digest</Field.Label>
      <Switch.Root class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      <Field.Description class="field-description switch-field-message">
        A summary of deployments, sent on Mondays.
      </Field.Description>
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Save policy</button>
    <p v-if="submitted" class="demo-readout">
      Submitted: <output data-testid="policy">{{ submitted }}</output>
    </p>
  </Form>
</template>
