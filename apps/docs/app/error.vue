<script setup lang="ts">
import type { NuxtError } from '#app'
import { usePageSeo } from '~/composables/usePageSeo'

const props = defineProps<{ error: NuxtError }>()
const notFound = props.error.statusCode === 404

usePageSeo({
  title: notFound ? 'Page not found' : 'Something went wrong',
  description:
    'This page does not exist. Find headless Vue components, guides and utilities from the base-vui documentation.',
  noindex: true,
})
</script>

<template>
  <NuxtLayout name="home">
    <section class="error-page" data-pagefind-ignore="all">
      <p class="error-page-code">{{ error.statusCode }}</p>
      <h1 class="error-page-title">{{ notFound ? 'Page not found' : 'Something went wrong' }}</h1>
      <p class="error-page-text">
        {{
          notFound
            ? 'The page you are looking for does not exist or has moved.'
            : 'The page could not be loaded. Try again, or go back to the documentation.'
        }}
      </p>
      <nav class="error-page-links" aria-label="Suggested pages">
        <NuxtLink to="/" class="button" data-variant="primary">Back to home</NuxtLink>
        <NuxtLink to="/components" class="button">Browse components</NuxtLink>
        <NuxtLink to="/guides/installation" class="button" data-variant="ghost"
          >Installation guide</NuxtLink
        >
      </nav>
    </section>
  </NuxtLayout>
</template>
