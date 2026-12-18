<script setup lang="ts">
import { definePageMeta } from '#imports'
definePageMeta({ layout: 'harness' })
</script>

<template>
  <div>
    <h1>vue-base</h1>
    <p>
      Unstyled SSR test harness for <code>@owuzan/vue-base</code>. Every component is
      server-rendered, prerendered and hydrated on these pages.
    </p>
  </div>
</template>
