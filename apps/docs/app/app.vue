<script setup lang="ts">
import { useHead } from '#imports'
import { onMounted } from 'vue'
import { site } from '~/site'

useHead({ titleTemplate: (title) => (title ? `${title} | ${site.name}` : site.name) })

// Lets e2e tests wait until hydration has finished.
onMounted(() => document.documentElement.setAttribute('data-hydrated', ''))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
