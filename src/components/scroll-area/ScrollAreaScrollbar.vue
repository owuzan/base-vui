<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { useDirection } from '../../internal/direction'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useEventListener } from '../../utils'
import {
  provideScrollbarContext,
  useScrollAreaContext,
  type ScrollAreaOrientation,
  type ScrollAreaState,
} from './context'
import { getMaxScroll, getTrack } from './geometry'

export interface ScrollAreaScrollbarProps extends PrimitiveProps {
  /** Whether the scrollbar controls vertical or horizontal scrolling. */
  orientation?: ScrollAreaOrientation
  /** Keep the scrollbar in the DOM when the viewport is not scrollable on its axis. */
  keepMounted?: boolean
}

export interface ScrollAreaScrollbarState extends ScrollAreaState {
  orientation: ScrollAreaOrientation
  hovering: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ScrollAreaScrollbarProps>(), {
  as: 'div',
  orientation: 'vertical',
})
defineSlots<{ default?: (state: ScrollAreaScrollbarState) => unknown }>()

const attrs = useAttrs()
const ctx = useScrollAreaContext('Scrollbar')
const direction = useDirection()
const { forwardRef, element } = useForwardElement()
const orientation = computed(() => props.orientation)
provideScrollbarContext(orientation)

watch(
  [element, orientation],
  ([el, o], _, onCleanup) => {
    ctx.scrollbarEls[o] = el
    onCleanup(() => {
      if (ctx.scrollbarEls[o] === el) ctx.scrollbarEls[o] = null
    })
  },
  { immediate: true },
)

const vertical = computed(() => props.orientation === 'vertical')
const visible = computed(() => props.keepMounted || ctx.hasOverflow[props.orientation])
const scrolling = computed(() => ctx.scrolling[props.orientation])

function onPointerdown(event: PointerEvent) {
  const bar = element.value
  const viewport = ctx.viewportEl.value
  const thumb = ctx.thumbEls[props.orientation]
  if (event.button !== 0 || !bar || !viewport) return
  if (thumb && thumb.contains(event.target as Node)) return
  const o = props.orientation
  const rect = bar.getBoundingClientRect()
  const track = getTrack(bar, o)
  const thumbSize = vertical.value ? ctx.thumbSize.height : ctx.thumbSize.width
  const range = track.length - thumbSize
  if (range <= 0) return
  const offset = vertical.value
    ? event.clientY - rect.top - bar.clientTop - track.start
    : event.clientX - rect.left - bar.clientLeft - track.start
  const ratio = Math.min(1, Math.max(0, (offset - thumbSize / 2) / range))
  const max = getMaxScroll(viewport, o)
  ctx.markUserInteraction()
  if (vertical.value) viewport.scrollTop = ratio * max
  else viewport.scrollLeft = direction.value === 'rtl' ? -(1 - ratio) * max : ratio * max
}

useEventListener(
  element,
  'wheel',
  (event: WheelEvent) => {
    const viewport = ctx.viewportEl.value
    if (!viewport || event.ctrlKey) return
    const delta = vertical.value ? event.deltaY || event.deltaX : event.deltaX || event.deltaY
    const before = vertical.value ? viewport.scrollTop : viewport.scrollLeft
    ctx.markUserInteraction()
    if (vertical.value) viewport.scrollTop += delta
    else viewport.scrollLeft += delta
    if ((vertical.value ? viewport.scrollTop : viewport.scrollLeft) !== before) {
      event.preventDefault()
    }
  },
  { passive: false },
)

const state = computed<ScrollAreaScrollbarState>(() => ({
  ...ctx.state.value,
  scrolling: scrolling.value,
  orientation: props.orientation,
  hovering: ctx.hovering.value,
}))

const scrollbarProps = computed(() =>
  mergeProps(
    {
      style: {
        position: 'absolute',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        ...(vertical.value
          ? {
              top: 0,
              bottom: 'var(--scroll-area-corner-height)',
              insetInlineEnd: 0,
              '--scroll-area-thumb-height': `${ctx.thumbSize.height}px`,
            }
          : {
              insetInlineStart: 0,
              insetInlineEnd: 'var(--scroll-area-corner-width)',
              bottom: 0,
              '--scroll-area-thumb-width': `${ctx.thumbSize.width}px`,
            }),
      },
      onPointerdown,
    },
    ctx.stateAttrs.value,
    {
      'data-orientation': props.orientation,
      'data-hovering': ctx.hovering.value ? '' : undefined,
      'data-scrolling': scrolling.value ? '' : undefined,
    },
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="visible" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="scrollbarProps">
    <slot v-bind="state" />
  </Primitive>
</template>
