<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useComboboxRootContext } from './context'

export type ComboboxIconProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ComboboxIconProps>(), { as: 'span' })
defineSlots<{ default?: () => unknown }>()

const attrs = useAttrs()
useComboboxRootContext('Icon')

const rootProps = computed(() => mergeProps({ 'aria-hidden': 'true' }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot>▼</slot>
  </Primitive>
</template>
