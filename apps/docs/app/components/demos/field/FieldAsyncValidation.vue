<script setup lang="ts">
import { Field } from 'base-vui-core'
import { PhCheckCircle, PhCircleNotch } from '@phosphor-icons/vue'
import { ref } from 'vue'

const taken = ['admin', 'acme', 'support']
const pending = ref(0)

async function validateHandle(value: unknown) {
  const handle = String(value ?? '')
  if (handle.length < 3) return 'Use at least 3 characters.'
  if (!/^[a-z0-9-]+$/.test(handle)) return 'Use lowercase letters, numbers and dashes.'
  pending.value += 1
  try {
    await new Promise((resolve) => setTimeout(resolve, 600))
    return taken.includes(handle) ? `@${handle} is already taken.` : null
  } finally {
    pending.value -= 1
  }
}
</script>

<template>
  <Field.Root
    validation-mode="onChange"
    :validation-debounce-time="300"
    :validate="validateHandle"
    class="field field-demo"
  >
    <Field.Label class="field-label">Handle</Field.Label>
    <Field.Control
      required
      autocomplete="off"
      spellcheck="false"
      placeholder="your-team"
      class="input"
    />
    <Field.Validity v-slot="{ validity, value }">
      <Field.Description v-if="pending" class="field-description field-status">
        <PhCircleNotch :size="14" class="field-status-spinner" />
        Checking availability…
      </Field.Description>
      <Field.Description
        v-else-if="validity.valid && value"
        class="field-description field-status"
        data-tone="success"
      >
        <PhCheckCircle :size="14" weight="fill" />
        @{{ value }} is available.
      </Field.Description>
      <Field.Description v-else class="field-description">
        Shown on your public profile. Try “admin”.
      </Field.Description>
    </Field.Validity>
    <Field.Error match="valueMissing" class="field-error">Choose a handle.</Field.Error>
    <Field.Error match="customError" class="field-error" />
  </Field.Root>
</template>
