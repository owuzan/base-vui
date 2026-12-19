<script setup lang="ts">
import { OTPField } from 'base-vui-core'
import { ref, useId, useTemplateRef } from 'vue'

type Status = 'idle' | 'checking' | 'verified' | 'wrong'

const id = useId()
const code = ref('')
const status = ref<Status>('idle')
const otp = useTemplateRef('otp')

async function verify(value: string) {
  status.value = 'checking'
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (code.value !== value) return
  status.value = value === '246810' ? 'verified' : 'wrong'
}

function clear() {
  code.value = ''
  status.value = 'idle'
  otp.value?.input?.focus()
}

function onChange() {
  if (status.value !== 'checking') status.value = 'idle'
}

const messages: Record<Status, string> = {
  idle: 'Waiting for 6 digits',
  checking: 'Checking…',
  verified: 'Verified',
  wrong: 'That code is not right',
}
</script>

<template>
  <div class="otp-field-stack">
    <label :for="id" class="field-label">Sign-in code</label>
    <OTPField.Root
      :id
      ref="otp"
      v-model="code"
      :length="6"
      :read-only="status === 'checking' || status === 'verified'"
      class="otp-field"
      @value-change="onChange"
      @value-complete="verify"
    >
      <OTPField.Input class="otp-field-input" />
      <OTPField.Input
        v-for="n in 5"
        :key="n"
        class="otp-field-input"
        :aria-label="`Character ${n + 1} of 6`"
      />
    </OTPField.Root>
    <p class="field-description">Hint: the code is 246810.</p>
    <div class="otp-field-actions">
      <p class="demo-readout" aria-live="polite">
        <output data-testid="otp-status" :data-status="status">{{ messages[status] }}</output>
      </p>
      <button
        type="button"
        class="button"
        data-size="sm"
        :disabled="code === '' || status === 'checking'"
        @click="clear"
      >
        Clear
      </button>
    </div>
  </div>
</template>
