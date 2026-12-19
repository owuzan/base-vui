<script setup lang="ts">
import { OTPField } from 'base-vui-core'
import { PhMinus } from '@phosphor-icons/vue'
import { useId } from 'vue'

const id = useId()
</script>

<template>
  <div class="otp-field-stack">
    <label :for="id" class="field-label">Pairing code</label>
    <OTPField.Root :id :length="6" class="otp-field">
      <div class="otp-field-group">
        <OTPField.Input class="otp-field-input" />
        <OTPField.Input class="otp-field-input" aria-label="Character 2 of 6" />
        <OTPField.Input class="otp-field-input" aria-label="Character 3 of 6" />
      </div>
      <OTPField.Separator class="otp-field-separator">
        <PhMinus :size="14" weight="bold" />
      </OTPField.Separator>
      <div class="otp-field-group">
        <OTPField.Input class="otp-field-input" aria-label="Character 4 of 6" />
        <OTPField.Input class="otp-field-input" aria-label="Character 5 of 6" />
        <OTPField.Input class="otp-field-input" aria-label="Character 6 of 6" />
      </div>
    </OTPField.Root>
    <p class="field-description">Shown on the TV you want to connect.</p>
  </div>
</template>
