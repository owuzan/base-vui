<script setup lang="ts">
import { Field } from 'base-vui-core'
import { PhCheck, PhX } from '@phosphor-icons/vue'

const rules = [
  { label: 'At least 12 characters', test: (v: string) => v.length >= 12 },
  { label: 'An uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'A number', test: (v: string) => /\d/.test(v) },
  { label: 'A symbol', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
]

function validatePassword(value: unknown) {
  const password = String(value ?? '')
  return rules.filter((rule) => !rule.test(password)).map((rule) => rule.label)
}
</script>

<template>
  <Field.Root validation-mode="onChange" :validate="validatePassword" class="field field-demo">
    <Field.Label class="field-label">New password</Field.Label>
    <Field.Control type="password" autocomplete="new-password" class="input" />
    <Field.Validity v-slot="{ value }">
      <ul class="field-checklist" aria-label="Password requirements">
        <li
          v-for="rule in rules"
          :key="rule.label"
          class="field-check"
          :data-met="rule.test(String(value ?? '')) || undefined"
        >
          <template v-if="rule.test(String(value ?? ''))">
            <PhCheck :size="14" weight="bold" aria-hidden="true" />
            <span class="sr-only">Done:</span>
          </template>
          <template v-else>
            <PhX :size="14" weight="bold" aria-hidden="true" />
            <span class="sr-only">Missing:</span>
          </template>
          {{ rule.label }}
        </li>
      </ul>
    </Field.Validity>
  </Field.Root>
</template>
