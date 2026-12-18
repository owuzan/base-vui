<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFloatingArrow } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { useSelectPositionerContext, useSelectRootContext } from './context'

export type SelectArrowProps = PrimitiveProps

export interface SelectArrowState {
  open: boolean
  side: string
  align: string | undefined
  uncentered: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<SelectArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: SelectArrowState) => unknown }>()

const ctx = useSelectRootContext('Arrow')
const positioner = useSelectPositionerContext('Arrow')
const { forwardRef, rootProps } = useFloatingArrow({
  positioner,
  arrowEl: positioner.arrowEl,
  attrs: useAttrs(),
  open: () => ctx.open.value,
  hidden: () => ctx.alignedMode.value,
})

const state = computed<SelectArrowState>(() => ({
  open: ctx.open.value,
  side: positioner.side.value,
  align: positioner.align.value,
  uncentered: positioner.arrowUncentered.value,
}))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
