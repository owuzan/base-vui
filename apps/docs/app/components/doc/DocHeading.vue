<script setup lang="ts">
import { PhLinkSimple } from '@phosphor-icons/vue'

defineProps<{ id: string; level?: 2 | 3 }>()
</script>

<template>
  <component :is="`h${level ?? 2}`" :id="id" class="doc-heading" :data-level="level ?? 2">
    <a :href="`#${id}`" class="doc-heading-anchor">
      <PhLinkSimple class="doc-heading-icon" :size="16" aria-hidden="true" />
      <slot />
    </a>
  </component>
</template>
