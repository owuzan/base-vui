<script setup lang="ts">
import { Button, Field, Form, type FormErrors } from 'base-vui-core'
import { ref } from 'vue'

const errors = ref<FormErrors>({})
const loading = ref(false)
const saved = ref('')

async function checkHomepage(value: string) {
  await new Promise((resolve) => setTimeout(resolve, 800))
  try {
    if (new URL(value).hostname.endsWith('example.com')) return 'The example domain is not allowed.'
  } catch {
    return 'This is not a valid URL.'
  }
  return null
}

async function submit(values: { url: string }) {
  if (loading.value) return
  loading.value = true
  const url = values.url
  const error = await checkHomepage(url)
  errors.value = error ? { url: error } : {}
  saved.value = error ? '' : url
  loading.value = false
}
</script>

<template>
  <Form class="demo-form form-stack" :errors :on-form-submit="submit">
    <Field.Root name="url" class="field">
      <Field.Label class="field-label">Homepage</Field.Label>
      <Field.Control
        type="url"
        required
        default-value="https://example.com"
        placeholder="https://acme.dev"
        pattern="https?://.*"
        class="input"
      />
      <Field.Error class="field-error" />
    </Field.Root>
    <Button
      type="submit"
      :disabled="loading"
      focusable-when-disabled
      class="button"
      data-variant="primary"
    >
      {{ loading ? 'Checking…' : 'Save' }}
    </Button>
    <p v-if="saved" class="demo-readout">
      Saved: <output data-testid="homepage">{{ saved }}</output>
    </p>
  </Form>
</template>
