<script setup lang="ts">
import { Input } from 'base-vui-core'
import { ref } from 'vue'

const limit = 280
const feedback = ref('')
</script>

<template>
  <div class="field input-demo">
    <label class="field">
      <span class="field-label">Feedback</span>
      <Input
        v-model="feedback"
        as="textarea"
        rows="4"
        :maxlength="limit"
        placeholder="What could we do better?"
        class="input input-textarea"
      />
    </label>
    <p class="field-description input-counter">
      <output data-testid="feedback-count">{{ feedback.length }}</output> / {{ limit }}
    </p>
  </div>
</template>
