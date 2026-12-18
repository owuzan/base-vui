<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useSelectRootContext } from './context'

export type SelectIconProps = PrimitiveProps

export interface SelectIconState {
  open: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<SelectIconProps>(), { as: 'span' })
defineSlots<{ default?: (state: SelectIconState) => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Icon')
const rootProps = computed(() =>
  mergeProps({ 'aria-hidden': 'true' }, dataAttrs({ popupOpen: ctx.open.value }), attrs),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :open="ctx.open.value" />
  </Primitive>
</template>
