<script setup lang="ts">
import { onMounted } from 'vue'

// Lets e2e tests wait until hydration has finished.
onMounted(() => document.documentElement.setAttribute('data-hydrated', ''))

const pages = [
  { to: '/', label: 'Home' },
  { to: '/forms', label: 'Forms' },
  { to: '/overlays', label: 'Overlays' },
  { to: '/display', label: 'Display' },
  { to: '/scenarios', label: 'Layered scenarios' },
]
</script>

<template>
  <div>
    <nav aria-label="Pages">
      <NuxtLink v-for="page in pages" :key="page.to" :to="page.to">{{ page.label }}</NuxtLink>
    </nav>
    <main>
      <NuxtPage />
    </main>
  </div>
</template>

<style>
nav {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
section {
  margin-bottom: 24px;
}
/* Custom controls render empty spans; give them a box so they can be seen and pressed. */
[role='checkbox'],
[role='radio'],
[role='switch'] {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 1px solid;
}
</style>
