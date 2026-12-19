<script setup lang="ts">
import { definePageMeta } from '#imports'
definePageMeta({ layout: 'harness' })
</script>

<template>
  <div>
    <h1>base-vui</h1>
    <p>
      Unstyled SSR test harness for <code>base-vui</code>. Every component is server-rendered,
      prerendered and hydrated on these pages.
    </p>
  </div>
</template>
