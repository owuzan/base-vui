<script setup lang="ts">
import { OTPField } from 'base-vui-core'
import { PhEye, PhEyeSlash } from '@phosphor-icons/vue'
import { ref, useId } from 'vue'

const id = useId()
const visible = ref(false)
</script>

<template>
  <div class="otp-field-stack">
    <label :for="id" class="field-label">Card PIN</label>
    <div class="otp-field-actions">
      <OTPField.Root :id :length="4" :mask="!visible" class="otp-field">
        <OTPField.Input class="otp-field-input" />
        <OTPField.Input
          v-for="n in 3"
          :key="n"
          class="otp-field-input"
          :aria-label="`Character ${n + 1} of 4`"
        />
      </OTPField.Root>
      <button
        type="button"
        class="button"
        data-variant="ghost"
        data-shape="square"
        :aria-pressed="visible"
        aria-label="Show PIN"
        @click="visible = !visible"
      >
        <PhEyeSlash v-if="visible" :size="18" />
        <PhEye v-else :size="18" />
      </button>
    </div>
  </div>
</template>
