<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import {
  useFloatingPositioner,
  type Align,
  type FloatingPositionerProps,
  type Side,
} from '../../internal/floating'
import { Primitive } from '../../internal/primitive'
import { provideNavigationMenuPositionerContext, useNavigationMenuRootContext } from './context'

export type NavigationMenuPositionerProps = FloatingPositionerProps

export interface NavigationMenuPositionerState {
  open: boolean
  side: Side
  align: Align
  anchorHidden: boolean
  /** Whether CSS transitions should be disabled (fresh open or closed). */
  instant: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<NavigationMenuPositionerProps>(), {
  as: 'div',
  side: 'bottom',
  align: 'center',
  anchor: undefined,
  collisionAvoidance: undefined,
})
defineSlots<{ default?: (state: NavigationMenuPositionerState) => unknown }>()

const root = useNavigationMenuRootContext('Positioner')
const { forwardRef, positioner, context, rootProps } = useFloatingPositioner({
  props,
  attrs: useAttrs(),
  open: () => root.open.value,
  mounted: () => root.mounted.value,
  anchor: () => root.activeTrigger.value,
  positionerEl: root.positionerEl,
  arrowEl: root.arrowEl,
  state: () => ({ instant: root.instant.value }),
  style: () => ({
    ...positioner.floatingStyles.value,
    ...(root.popupSize.width > 0
      ? {
          '--positioner-width': `${root.popupSize.width}px`,
          '--positioner-height': `${root.popupSize.height}px`,
        }
      : {}),
  }),
})
provideNavigationMenuPositionerContext(context)

const state = computed<NavigationMenuPositionerState>(() => ({
  open: root.open.value,
  side: context.side.value,
  align: context.align.value,
  anchorHidden: context.anchorHidden.value,
  instant: root.instant.value,
}))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
