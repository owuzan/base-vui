<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { missingContextError } from '../../internal/context'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useMenuRootContext } from './context'

export type MenuEmptyProps = PrimitiveProps
export type MenuEmptyState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<MenuEmptyProps>(), { as: 'div' })

const attrs = useAttrs()
const ctx = useMenuRootContext('Empty')
if (!ctx.filter) throw missingContextError('Menu', 'Empty', 'FilterProvider')

const filter = ctx.filter
const empty = computed(() => filter.query.value.trim() !== '' && !ctx.hasVisibleItems.value)
const rootProps = computed(() =>
  mergeProps({ role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, attrs),
)
</script>

<!-- Always rendered so screen readers announce the message when it appears. -->
<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot v-if="empty" /></Primitive>
</template>
