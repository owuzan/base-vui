<script setup lang="ts">
import { Separator } from 'base-vui-core'
import { PhGithubLogo, PhGoogleLogo } from '@phosphor-icons/vue'
import { ref } from 'vue'

const email = ref('')
const sentTo = ref('')
</script>

<template>
  <form class="separator-sign-in" @submit.prevent="sentTo = email">
    <button type="button" class="button separator-sign-in-provider">
      <PhGithubLogo :size="16" weight="fill" />
      Continue with GitHub
    </button>
    <button type="button" class="button separator-sign-in-provider">
      <PhGoogleLogo :size="16" weight="bold" />
      Continue with Google
    </button>
    <div class="separator-label-row">
      <Separator class="separator" />
      <span class="separator-label">or</span>
      <Separator class="separator" />
    </div>
    <label class="field">
      <span class="field-label">Work email</span>
      <input v-model="email" type="email" required class="input" placeholder="you@company.com" />
    </label>
    <button type="submit" class="button" data-variant="primary">Email me a sign-in link</button>
    <p v-if="sentTo" class="demo-readout">
      Link sent to <output data-testid="sent-to">{{ sentTo }}</output>
    </p>
  </form>
</template>
