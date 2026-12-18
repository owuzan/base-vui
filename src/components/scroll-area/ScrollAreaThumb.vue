<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useScrollAreaContext, useScrollbarContext, type ScrollAreaOrientation } from './context'
import { getMaxScroll, getTrack } from './geometry'

export type ScrollAreaThumbProps = PrimitiveProps

export interface ScrollAreaThumbState {
  orientation: ScrollAreaOrientation
  scrolling: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ScrollAreaThumbProps>(), { as: 'div' })
defineSlots<{ default?: (state: ScrollAreaThumbState) => unknown }>()

const attrs = useAttrs()
const ctx = useScrollAreaContext('Thumb')
const { orientation } = useScrollbarContext('Thumb')
const { forwardRef, element } = useForwardElement()

watch(
  [element, orientation],
  ([el, o], _, onCleanup) => {
    ctx.thumbEls[o] = el
    onCleanup(() => {
      if (ctx.thumbEls[o] === el) ctx.thumbEls[o] = null
    })
  },
  { immediate: true },
)

const vertical = computed(() => orientation.value === 'vertical')
let drag: { pointer: number; scroll: number; ratio: number } | null = null

function onPointerdown(event: PointerEvent) {
  const viewport = ctx.viewportEl.value
  const bar = ctx.scrollbarEls[orientation.value]
  if (event.button !== 0 || !viewport || !bar) return
  const track = getTrack(bar, orientation.value)
  const thumbSize = vertical.value ? ctx.thumbSize.height : ctx.thumbSize.width
  const range = track.length - thumbSize
  if (range <= 0) return
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
  drag = {
    pointer: vertical.value ? event.clientY : event.clientX,
    scroll: vertical.value ? viewport.scrollTop : viewport.scrollLeft,
    ratio: getMaxScroll(viewport, orientation.value) / range,
  }
  ctx.markUserInteraction()
}

function onPointermove(event: PointerEvent) {
  const viewport = ctx.viewportEl.value
  if (!drag || !viewport) return
  const delta = (vertical.value ? event.clientY : event.clientX) - drag.pointer
  if (vertical.value) viewport.scrollTop = drag.scroll + delta * drag.ratio
  else viewport.scrollLeft = drag.scroll + delta * drag.ratio
}

function onPointerup(event: PointerEvent) {
  if (!drag) return
  drag = null
  const target = event.currentTarget as HTMLElement
  if (target.hasPointerCapture?.(event.pointerId)) target.releasePointerCapture(event.pointerId)
}

const scrolling = computed(() => ctx.scrolling[orientation.value])
const state = computed<ScrollAreaThumbState>(() => ({
  orientation: orientation.value,
  scrolling: scrolling.value,
}))

const thumbProps = computed(() => {
  const offset = ctx.thumbOffset[orientation.value]
  return mergeProps(
    {
      style: vertical.value
        ? {
            height: 'var(--scroll-area-thumb-height)',
            transform: `translate3d(0, ${offset}px, 0)`,
          }
        : {
            width: 'var(--scroll-area-thumb-width)',
            transform: `translate3d(${offset}px, 0, 0)`,
          },
      onPointerdown,
      onPointermove,
      onPointerup,
      onPointercancel: onPointerup,
      onLostpointercapture: () => (drag = null),
    },
    {
      'data-orientation': orientation.value,
      'data-scrolling': scrolling.value ? '' : undefined,
    },
    attrs,
  )
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="thumbProps">
    <slot v-bind="state" />
  </Primitive>
</template>
