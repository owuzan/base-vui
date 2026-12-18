<script setup lang="ts">
import { useAttrs } from 'vue'
import { useFloatingArrow, type Align, type Side } from '../../internal/floating'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { useNavigationMenuPositionerContext, useNavigationMenuRootContext } from './context'

export type NavigationMenuArrowProps = PrimitiveProps

export interface NavigationMenuArrowState {
  open: boolean
  side: Side
  align: Align
  uncentered: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<NavigationMenuArrowProps>(), { as: 'div' })
defineSlots<{ default?: (state: NavigationMenuArrowState) => unknown }>()

const root = useNavigationMenuRootContext('Arrow')
const positioner = useNavigationMenuPositionerContext()
const { forwardRef, rootProps } = useFloatingArrow({
  positioner,
  arrowEl: root.arrowEl,
  attrs: useAttrs(),
  open: () => root.open.value,
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot
      :open="root.open.value"
      :side="positioner?.side.value ?? 'bottom'"
      :align="positioner?.align.value ?? 'center'"
      :uncentered="!!positioner?.arrowUncentered.value"
    />
  </Primitive>
</template>
