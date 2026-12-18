<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'

export type ComboboxRowProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxRowProps>(), { as: 'div' })

const attrs = useAttrs()
const rootProps = computed(() => mergeProps({ role: 'row' }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps"><slot /></Primitive>
</template>
