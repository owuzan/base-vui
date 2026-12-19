<script setup lang="ts">
import { Field, Meter } from 'base-vui-core'
import { computed, ref } from 'vue'

const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']
const levels = ['danger', 'danger', 'warning', 'normal', 'success']

const password = ref('')
const score = computed(() => {
  const value = password.value
  if (value.length < 8) return 0
  return [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((rule) => rule.test(value)).length
})
</script>

<template>
  <div class="meter-form">
    <Field.Root class="field">
      <Field.Label class="field-label">Password</Field.Label>
      <Field.Control v-model="password" type="password" autocomplete="new-password" class="input" />
      <Field.Description class="field-description">
        At least 8 characters. Mix cases, numbers and symbols.
      </Field.Description>
    </Field.Root>
    <Meter.Root
      :value="score"
      :max="4"
      :get-aria-value-text="() => labels[score]!"
      class="meter"
      data-size="sm"
    >
      <Meter.Label class="meter-label">Strength</Meter.Label>
      <Meter.Value class="meter-value">{{ labels[score] }}</Meter.Value>
      <Meter.Track class="meter-track">
        <Meter.Indicator :data-level="levels[score]" class="meter-indicator" />
      </Meter.Track>
    </Meter.Root>
  </div>
</template>
