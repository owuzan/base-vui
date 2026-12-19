<script setup lang="ts">
import { useHead } from '#imports'

// Test fixtures, not documentation: keep them out of search results.
useHead({ title: 'Test harness', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const pages = [
  { to: '/harness', label: 'Home' },
  { to: '/harness/forms', label: 'Forms' },
  { to: '/harness/overlays', label: 'Overlays' },
  { to: '/harness/display', label: 'Display' },
  { to: '/harness/scenarios', label: 'Layered scenarios' },
]
</script>

<template>
  <div class="harness">
    <nav aria-label="Pages">
      <NuxtLink v-for="page in pages" :key="page.to" :to="page.to">{{ page.label }}</NuxtLink>
    </nav>
    <main>
      <slot />
    </main>
  </div>
</template>

<style>
.harness {
  padding: 16px;
}
.harness > nav {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
.harness section {
  margin-bottom: 24px;
}
/* Custom controls render empty spans; give them a box so they can be seen and pressed. */
.harness [role='checkbox'],
.harness [role='radio'],
.harness [role='switch'] {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 1px solid;
}
</style>
