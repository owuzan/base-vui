<script setup lang="ts">
import { computed, shallowRef, useAttrs } from 'vue'
import type { Boundary } from '@floating-ui/vue'
import {
  usePositioner,
  type Align,
  type CollisionAvoidance,
  type OffsetValue,
  type PositionerAnchor,
  type Side,
} from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { provideToastPositionerContext, useToastProviderContext } from './context'
import type { ToastObject } from './store'

export interface ToastPositionerProps extends PrimitiveProps {
  /** The toast to position. Its `positionerProps` act as defaults for the props below. */
  toast: ToastObject
  /** Element the toast is anchored to. */
  anchor?: PositionerAnchor | (() => PositionerAnchor)
  side?: Side
  align?: Align
  sideOffset?: OffsetValue
  alignOffset?: OffsetValue
  arrowPadding?: number
  collisionAvoidance?: CollisionAvoidance
  collisionBoundary?: 'clipping-ancestors' | Boundary
  collisionPadding?: number | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>
  sticky?: boolean
  positionMethod?: 'absolute' | 'fixed'
  disableAnchorTracking?: boolean
}

export interface ToastPositionerState {
  side: Side
  align: Align
  anchorHidden: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ToastPositionerProps>(), {
  sticky: undefined,
  disableAnchorTracking: undefined,
})
defineSlots<{ default?: (state: ToastPositionerState) => unknown }>()

const attrs = useAttrs()
const provider = useToastProviderContext('Positioner')
const { forwardRef, element } = useForwardElement()
const arrowEl = shallowRef<HTMLElement | null>(null)

const positioner = usePositioner(() => {
  const defaults = props.toast.positionerProps ?? {}
  const boundary = props.collisionBoundary ?? defaults.collisionBoundary
  return {
    open: true,
    anchor: props.anchor ?? defaults.anchor,
    floating: element,
    arrow: arrowEl,
    side: props.side ?? defaults.side ?? 'top',
    align: props.align ?? defaults.align ?? 'center',
    sideOffset: props.sideOffset ?? defaults.sideOffset ?? 0,
    alignOffset: props.alignOffset ?? defaults.alignOffset ?? 0,
    arrowPadding: props.arrowPadding ?? defaults.arrowPadding ?? 5,
    collisionAvoidance: props.collisionAvoidance ??
      defaults.collisionAvoidance ?? { fallbackAxisSide: 'end' },
    collisionBoundary: boundary === 'clipping-ancestors' ? undefined : boundary,
    collisionPadding: props.collisionPadding ?? defaults.collisionPadding ?? 5,
    sticky: props.sticky ?? defaults.sticky ?? false,
    positionMethod: props.positionMethod ?? defaults.positionMethod ?? 'absolute',
    trackAnchor: !(props.disableAnchorTracking ?? defaults.disableAnchorTracking ?? false),
  }
})

provideToastPositionerContext({
  side: positioner.side,
  align: positioner.align,
  anchorHidden: positioner.anchorHidden,
  arrowUncentered: positioner.arrowUncentered,
  arrowStyles: positioner.arrowStyles,
  arrowEl,
})

const state = computed<ToastPositionerState>(() => ({
  side: positioner.side.value,
  align: positioner.align.value,
  anchorHidden: positioner.anchorHidden.value,
}))

const tag = computed(() => props.as ?? props.toast.positionerProps?.as ?? 'div')

const rootProps = computed(() => {
  const layout = provider.layout.value.get(props.toast.id)
  const ending = props.toast.transitionStatus === 'ending'
  const { class: defaultClass, style: defaultStyle } = props.toast.positionerProps ?? {}
  return mergeProps(
    {
      role: 'presentation',
      style: {
        ...positioner.floatingStyles.value,
        '--toast-index': ending ? layout?.domIndex : layout?.visibleIndex,
      },
    },
    positioner.positionerAttrs.value,
    { class: defaultClass, style: defaultStyle },
    attrs,
  )
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="tag" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
