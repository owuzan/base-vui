<script setup lang="ts">
import { OTPField } from 'base-vui-core'
import { ref, useId } from 'vue'

const id = useId()
const code = ref('')
const feedback = ref('')

const normalizeRecoveryCode = (value: string) => value.toUpperCase()

function onInvalid(value: string) {
  feedback.value = `Ignored characters in “${value}”. Use letters and numbers only.`
}
</script>

<template>
  <div class="otp-field-stack">
    <label :for="id" class="field-label">Recovery code</label>
    <OTPField.Root
      :id
      v-model="code"
      :length="6"
      validation-type="alphanumeric"
      :normalize-value="normalizeRecoveryCode"
      :aria-describedby="`${id}-description`"
      class="otp-field"
      @value-change="feedback = ''"
      @value-invalid="onInvalid"
    >
      <OTPField.Input class="otp-field-input" />
      <OTPField.Input
        v-for="n in 5"
        :key="n"
        class="otp-field-input"
        :aria-label="`Character ${n + 1} of 6`"
      />
    </OTPField.Root>
    <p :id="`${id}-description`" class="field-description">
      Letters and numbers, such as 7KQ2MX. Lowercase is converted for you.
    </p>
    <p class="otp-field-feedback" aria-live="polite" data-testid="otp-feedback">{{ feedback }}</p>
    <p class="demo-readout">
      Value: <output data-testid="recovery-code">{{ code || '—' }}</output>
    </p>
  </div>
</template>
