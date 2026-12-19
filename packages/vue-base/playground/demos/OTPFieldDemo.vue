<script setup lang="ts">
import { ref } from 'vue'
import { Field, OTPField } from 'base-vui-core'

const code = ref('')
const completed = ref('')
const submitted = ref('')
const rejected = ref('')

function onSubmit(event: Event) {
  event.preventDefault()
  submitted.value = String(new FormData(event.target as HTMLFormElement).get('invite'))
}
</script>

<template>
  <section class="demo-section">
    <h3>Verification code</h3>
    <Field.Root name="code">
      <Field.Label>Enter the 6-digit code</Field.Label>
      <OTPField.Root
        v-model="code"
        :length="6"
        class="otp"
        @value-complete="(value: string) => (completed = value)"
      >
        <OTPField.Input class="slot" />
        <OTPField.Input class="slot" aria-label="Character 2 of 6" />
        <OTPField.Input class="slot" aria-label="Character 3 of 6" />
        <OTPField.Separator class="sep" />
        <OTPField.Input class="slot" aria-label="Character 4 of 6" />
        <OTPField.Input class="slot" aria-label="Character 5 of 6" />
        <OTPField.Input class="slot" aria-label="Character 6 of 6" />
      </OTPField.Root>
    </Field.Root>
    <p class="hint">Value: {{ code || 'empty' }} · Completed: {{ completed || 'no' }}</p>
  </section>

  <section class="demo-section">
    <h3>Invite code: uppercase normalization, auto submit through the form prop</h3>
    <form id="invite-form" @submit="onSubmit"></form>
    <OTPField.Root
      name="invite"
      form="invite-form"
      :length="5"
      validation-type="alphanumeric"
      :normalize-value="(v: string) => v.toUpperCase()"
      auto-submit
      class="otp"
      aria-label="Invite code"
      @value-invalid="(value: string) => (rejected = value)"
    >
      <OTPField.Input v-for="i in 5" :key="i" class="slot" :aria-label="`Character ${i} of 5`" />
    </OTPField.Root>
    <p class="hint">
      Submitted: {{ submitted || 'not yet' }} · Last rejected input: {{ rejected || 'none' }} ·
      Ctrl/Cmd+Backspace clears, Up/Down jump to the ends.
    </p>
  </section>

  <section class="demo-section">
    <h3>Masked alphanumeric</h3>
    <OTPField.Root :length="4" mask validation-type="alphanumeric" class="otp" aria-label="PIN">
      <OTPField.Input v-for="i in 4" :key="i" class="slot" :aria-label="`Character ${i} of 4`" />
    </OTPField.Root>
  </section>
</template>

<style scoped>
.otp {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}
.slot {
  width: 36px;
  height: 44px;
  text-align: center;
  font-size: 1.2rem;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
}
.slot:focus {
  outline: 2px solid #6366f1;
  border-color: transparent;
}
.slot[data-filled] {
  border-color: #6366f1;
}
.otp[data-complete] .slot {
  background: #eef2ff;
}
.sep {
  width: 8px;
  height: 2px;
  background: #a3a3a3;
}
</style>
