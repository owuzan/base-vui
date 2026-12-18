<script setup lang="ts">
import { site } from '~/site'
</script>

<template>
  <NuxtLink to="/" class="wordmark" :aria-label="`${site.name} home`">
    <svg class="wordmark-mark" viewBox="0 0 20 20" aria-hidden="true">
      <rect x="6.5" y="1.5" width="12" height="12" rx="3" class="wordmark-back" />
      <rect x="1.5" y="6.5" width="12" height="12" rx="3" class="wordmark-front" />
    </svg>
    <span>{{ site.name }}</span>
  </NuxtLink>
</template>
