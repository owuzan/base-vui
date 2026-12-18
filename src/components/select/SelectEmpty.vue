<script setup lang="ts">
import { computed, onMounted, ref, useAttrs } from 'vue'
import { missingContextError } from '../../internal/context'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useSelectRootContext } from './context'

export type SelectEmptyProps = PrimitiveProps
export type SelectEmptyState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<SelectEmptyProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Empty')
const filter = ctx.filter
if (!filter) throw missingContextError('Select', 'Empty', 'FilterProvider')

// Items register after this part's first render; deciding before that would flash the message.
const ready = ref(false)
onMounted(() => (ready.value = true))
const visible = computed(() => ready.value && filter.visibleCount.value === 0)

const rootProps = computed(() =>
  mergeProps({ role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, attrs),
)
</script>

<template>
  <Primitive v-if="visible" :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
