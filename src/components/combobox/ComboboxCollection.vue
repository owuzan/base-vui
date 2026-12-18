<script setup lang="ts">
import { computed } from 'vue'
import { useComboboxGroupContext, useComboboxRootContext, type ComboboxItemValue } from './context'

defineSlots<{ default?: (props: { item: ComboboxItemValue; index: number }) => unknown }>()

const ctx = useComboboxRootContext('Collection')
const group = useComboboxGroupContext()
const items = computed(() => group?.items.value ?? ctx.filteredItems.value)
</script>

<template>
  <template v-for="(item, index) in items" :key="index">
    <slot :item="item" :index="index" />
  </template>
</template>
