<script setup lang="ts">
import { useHead } from '#imports'
import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'
import { onMounted } from 'vue'
import { fullTitle } from '~/composables/usePageSeo'
import { site } from '~/site'

// Inter sets all body text: fetch its Latin subset with the HTML instead of after the CSS.
useHead({
  titleTemplate: (title) => (title ? fullTitle(title) : site.name),
  link: [
    { rel: 'preload', as: 'font', type: 'font/woff2', href: interLatin, crossorigin: 'anonymous' },
  ],
})

// Lets e2e tests wait until hydration has finished.
onMounted(() => document.documentElement.setAttribute('data-hydrated', ''))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
