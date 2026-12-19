<script setup lang="ts">
import { Input } from 'base-vui-core'
import { PhMagnifyingGlass, PhX } from '@phosphor-icons/vue'
import { computed, ref, useTemplateRef, type ComponentPublicInstance } from 'vue'

const regions = [
  'Amsterdam',
  'Frankfurt',
  'London',
  'Singapore',
  'São Paulo',
  'Sydney',
  'Tokyo',
  'Washington, D.C.',
]
const query = ref('')
const input = useTemplateRef<ComponentPublicInstance>('search')
const matches = computed(() =>
  regions.filter((region) => region.toLowerCase().includes(query.value.trim().toLowerCase())),
)

function clear() {
  query.value = ''
  ;(input.value?.$el as HTMLInputElement | undefined)?.focus()
}
</script>

<template>
  <div class="input-demo input-stack">
    <div class="input-group">
      <PhMagnifyingGlass :size="16" class="input-group-icon" aria-hidden="true" />
      <Input
        ref="search"
        v-model="query"
        type="search"
        placeholder="Search regions"
        aria-label="Search regions"
        class="input-group-control"
      />
      <button
        v-if="query"
        type="button"
        class="input-group-action"
        aria-label="Clear search"
        @click="clear"
      >
        <PhX :size="14" />
      </button>
    </div>
    <ul class="input-results" aria-label="Regions">
      <li v-for="region in matches" :key="region" class="input-result">{{ region }}</li>
      <li v-if="!matches.length" class="input-result input-result-empty">No regions found.</li>
    </ul>
  </div>
</template>
