<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { provideListboxGroupContext } from './context'

export type ListboxGroupProps = PrimitiveProps

/** Base UI exposes no state for this part. */
export type ListboxGroupState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ListboxGroupProps>(), { as: 'div' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
const labelId = ref<string | undefined>()
provideListboxGroupContext({ labelId })
const rootProps = computed(() =>
  mergeProps({ role: 'group', 'aria-labelledby': labelId.value }, attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
