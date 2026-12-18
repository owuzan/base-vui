<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useStyleElement } from '../csp-provider/styleElement'
import { useScrollAreaContext, type ScrollAreaState } from './context'

export type ScrollAreaViewportProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ScrollAreaViewportProps>(), { as: 'div' })
defineSlots<{ default?: (state: ScrollAreaState) => unknown }>()

const HIDE_SCROLLBAR_ATTRIBUTE = 'data-base-ui-scroll-area-viewport'
// Base UI's shared stylesheet, so its class names work as documented for `disableStyleElements`.
const STYLE_SHEET = `.base-ui-disable-scrollbar{scrollbar-width:none}@supports not (scrollbar-width:none){.base-ui-disable-scrollbar::-webkit-scrollbar{display:none}}@supports (-webkit-backdrop-filter:none){@layer{.base-ui-scroll-area-content{--scroll-area-overflow-x-start:initial;--scroll-area-overflow-x-end:initial;--scroll-area-overflow-y-start:initial;--scroll-area-overflow-y-end:initial}}}[${HIDE_SCROLLBAR_ATTRIBUTE}]::-webkit-scrollbar{display:none}`

const OVERFLOW_VARIABLES = [
  '--scroll-area-overflow-x-start',
  '--scroll-area-overflow-x-end',
  '--scroll-area-overflow-y-start',
  '--scroll-area-overflow-y-end',
]
let overflowVariablesRegistered = false

// Children must opt in with `inherit`, as in Base UI. WebKit resets the variables on Content instead.
function removeCSSVariableInheritance() {
  if (overflowVariablesRegistered || typeof CSS === 'undefined') return
  overflowVariablesRegistered = true
  if (!('registerProperty' in CSS) || CSS.supports('-webkit-backdrop-filter:none')) return
  for (const name of OVERFLOW_VARIABLES) {
    try {
      CSS.registerProperty({ name, syntax: '<length>', inherits: false, initialValue: '0px' })
    } catch {
      // Already registered by another copy of the library or by the page.
    }
  }
}

removeCSSVariableInheritance()

const attrs = useAttrs()
const ctx = useScrollAreaContext('Viewport')
const { forwardRef, element } = useForwardElement(ctx.viewportEl)
useStyleElement(HIDE_SCROLLBAR_ATTRIBUTE, STYLE_SHEET, element)

const onUserInteraction = () => ctx.markUserInteraction()

const viewportProps = computed(() =>
  mergeProps(
    {
      role: 'presentation',
      class: 'base-ui-disable-scrollbar',
      [HIDE_SCROLLBAR_ATTRIBUTE]: '',
      tabindex: ctx.hasOverflow.vertical || ctx.hasOverflow.horizontal ? 0 : undefined,
      style: {
        overflow: 'scroll',
        scrollbarWidth: 'none',
        '--scroll-area-overflow-x-start': `${ctx.distances.xStart}px`,
        '--scroll-area-overflow-x-end': `${ctx.distances.xEnd}px`,
        '--scroll-area-overflow-y-start': `${ctx.distances.yStart}px`,
        '--scroll-area-overflow-y-end': `${ctx.distances.yEnd}px`,
      },
      onScroll: ctx.handleScroll,
      onWheel: onUserInteraction,
      onTouchmove: onUserInteraction,
      onPointermove: onUserInteraction,
      onPointerenter: onUserInteraction,
      onKeydown: onUserInteraction,
    },
    ctx.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="viewportProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
