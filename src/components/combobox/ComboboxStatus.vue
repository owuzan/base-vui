<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'

export type ComboboxStatusProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxStatusProps>(), { as: 'div' })

const attrs = useAttrs()
const rootProps = computed(() =>
  mergeProps({ role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
