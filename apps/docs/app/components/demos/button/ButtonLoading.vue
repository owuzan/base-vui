<script setup lang="ts">
import { Button } from 'base-vui-core'
import { PhSpinnerGap } from '@phosphor-icons/vue'
import { ref } from 'vue'

const email = ref('')
const pending = ref(false)
const status = ref('Not subscribed')

async function subscribe() {
  if (pending.value) return
  pending.value = true
  status.value = 'Subscribing…'
  await new Promise((resolve) => setTimeout(resolve, 1200))
  pending.value = false
  status.value = `Subscribed ${email.value}`
}
</script>

<template>
  <form class="demo-form" @submit.prevent="subscribe">
    <label class="field">
      <span class="field-label">Email</span>
      <input
        v-model="email"
        class="input"
        type="email"
        placeholder="you@example.com"
        autocomplete="email"
        required
      />
    </label>
    <Button
      type="submit"
      class="button"
      data-variant="primary"
      :disabled="pending"
      focusable-when-disabled
    >
      <PhSpinnerGap v-if="pending" class="button-spinner" :size="16" />
      {{ pending ? 'Subscribing…' : 'Subscribe' }}
    </Button>
    <p class="demo-readout" aria-live="polite">
      <output data-testid="newsletter-status">{{ status }}</output>
    </p>
  </form>
</template>
