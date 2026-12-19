<script setup lang="ts">
import { Field, PasswordField } from 'base-vui-core'
import { PhCheck, PhEye, PhEyeSlash, PhX } from '@phosphor-icons/vue'

const rules = [
  { label: 'At least 12 characters', test: (v: string) => v.length >= 12 },
  { label: 'An uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'A number', test: (v: string) => /\d/.test(v) },
  { label: 'A symbol', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
]

const strengths = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

function missing(value: unknown) {
  return rules.filter((rule) => !rule.test(String(value ?? '')))
}

function validate(value: unknown) {
  return missing(value).map((rule) => rule.label)
}
</script>

<template>
  <Field.Root validation-mode="onChange" :validate class="field password-field">
    <Field.Label class="field-label">Choose a password</Field.Label>
    <PasswordField.Root>
      <PasswordField.Group class="input-group">
        <PasswordField.Input
          class="input-group-control password-field-input"
          autocomplete="new-password"
        />
        <PasswordField.Toggle class="input-group-action" aria-label="Show password">
          <PasswordField.ToggleIndicator match="off" class="password-field-indicator">
            <PhEyeSlash :size="18" />
          </PasswordField.ToggleIndicator>
          <PasswordField.ToggleIndicator match="on" class="password-field-indicator">
            <PhEye :size="18" />
          </PasswordField.ToggleIndicator>
        </PasswordField.Toggle>
      </PasswordField.Group>
    </PasswordField.Root>
    <Field.Validity v-slot="{ value }">
      <div class="password-field-strength">
        <div class="password-field-meter" aria-hidden="true">
          <span
            v-for="n in rules.length"
            :key="n"
            class="password-field-meter-segment"
            :data-filled="rules.length - missing(value).length >= n || undefined"
          />
        </div>
        <output data-testid="strength" class="password-field-strength-label">
          {{ strengths[rules.length - missing(value).length] }}
        </output>
      </div>
      <ul class="password-field-checklist" aria-label="Password requirements">
        <li
          v-for="rule in rules"
          :key="rule.label"
          class="password-field-check"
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
