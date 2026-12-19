<script setup lang="ts">
import { OTPField } from 'base-vui-core'
import { useId } from 'vue'

const id = useId()
</script>

<template>
  <div class="otp-field-stack">
    <label :for="id" class="field-label">Verification code</label>
    <OTPField.Root :id :length="6" :aria-describedby="`${id}-description`" class="otp-field">
      <OTPField.Input class="otp-field-input" />
      <OTPField.Input
        v-for="n in 5"
        :key="n"
        class="otp-field-input"
        :aria-label="`Character ${n + 1} of 6`"
      />
    </OTPField.Root>
    <p :id="`${id}-description`" class="field-description">
      Enter the 6-digit code we sent to your phone.
    </p>
  </div>
</template>
