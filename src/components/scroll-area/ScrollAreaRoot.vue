<script setup lang="ts">
import { computed, onScopeDispose, useAttrs, watch } from 'vue'
import { useDirection } from '../../internal/direction'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useAnimationFrame, useTimeout } from '../../utils'
import {
  createScrollAreaContext,
  provideScrollAreaContext,
  type ScrollAreaOrientation,
  type ScrollAreaState,
} from './context'
import { getMaxScroll, getTrack } from './geometry'

export type OverflowEdgeThreshold =
  number | Partial<{ xStart: number; xEnd: number; yStart: number; yEnd: number }>

export interface ScrollAreaRootProps extends PrimitiveProps {
  /** Distance in px the content must be scrolled past an edge before the overflow edge attributes apply. */
  overflowEdgeThreshold?: OverflowEdgeThreshold
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ScrollAreaRootProps>(), {
  as: 'div',
  overflowEdgeThreshold: 0,
})
defineSlots<{ default?: (state: ScrollAreaState) => unknown }>()

const SCROLL_TIMEOUT = 500
const MIN_THUMB_SIZE = 16

const attrs = useAttrs()
const direction = useDirection()
const { forwardRef, element } = useForwardElement()
const base = createScrollAreaContext()
base.rootEl = element

const threshold = computed(() => {
  const value = props.overflowEdgeThreshold
  if (typeof value === 'number') return { xStart: value, xEnd: value, yStart: value, yEnd: value }
  return { xStart: 0, xEnd: 0, yStart: 0, yEnd: 0, ...value }
})

function getMargins(thumb: HTMLElement | null, vertical: boolean) {
  if (!thumb) return 0
  const style = getComputedStyle(thumb)
  const [a, b] = vertical
    ? [style.marginTop, style.marginBottom]
    : [style.marginLeft, style.marginRight]
  return (parseFloat(a) || 0) + (parseFloat(b) || 0)
}

function updateThumb(orientation: ScrollAreaOrientation, viewport: HTMLElement) {
  const bar = base.scrollbarEls[orientation]
  if (!bar) return
  const vertical = orientation === 'vertical'
  const client = vertical ? viewport.clientHeight : viewport.clientWidth
  const scroll = vertical ? viewport.scrollHeight : viewport.scrollWidth
  const position = vertical ? viewport.scrollTop : viewport.scrollLeft
  const track = getTrack(bar, orientation).length
  const size = Math.min(track, scroll > 0 ? Math.max(MIN_THUMB_SIZE, (track * client) / scroll) : 0)
  const max = getMaxScroll(viewport, orientation)
  const maxOffset = Math.max(0, track - size - getMargins(base.thumbEls[orientation], vertical))
  if (vertical) base.thumbSize.height = size
  else base.thumbSize.width = size
  base.thumbOffset[orientation] = max > 0 ? (position / max) * maxOffset : 0
}

function update() {
  const viewport = base.viewportEl.value
  if (!viewport) return
  const maxY = Math.max(0, viewport.scrollHeight - viewport.clientHeight)
  const maxX = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
  const top = Math.min(maxY, Math.max(0, viewport.scrollTop))
  const left = Math.min(maxX, Math.abs(viewport.scrollLeft))
  const t = threshold.value

  base.hasOverflow.vertical = maxY > 0
  base.hasOverflow.horizontal = maxX > 0
  base.distances.yStart = Math.round(top)
  base.distances.yEnd = Math.round(maxY - top)
  base.distances.xStart = Math.round(left)
  base.distances.xEnd = Math.round(maxX - left)
  base.edges.yStart = base.distances.yStart > t.yStart
  base.edges.yEnd = base.distances.yEnd > t.yEnd
  base.edges.xStart = base.distances.xStart > t.xStart
  base.edges.xEnd = base.distances.xEnd > t.xEnd

  updateThumb('vertical', viewport)
  updateThumb('horizontal', viewport)

  const barY = base.scrollbarEls.vertical
  const barX = base.scrollbarEls.horizontal
  const showCorner = !!barY && !!barX && maxX > 0 && maxY > 0
  base.cornerSize.width = showCorner ? barY.offsetWidth : 0
  base.cornerSize.height = showCorner ? barX.offsetHeight : 0
}

const frame = useAnimationFrame()
const scheduleUpdate = () => frame.request(update)

const timeouts = { vertical: useTimeout(), horizontal: useTimeout() }
let userInteracted = false
let lastTop = 0
let lastLeft = 0

function setScrolling(orientation: ScrollAreaOrientation) {
  base.scrolling[orientation] = true
  timeouts[orientation].start(SCROLL_TIMEOUT, () => (base.scrolling[orientation] = false))
}

function handleScroll() {
  const viewport = base.viewportEl.value
  if (!viewport) return
  if (userInteracted) {
    if (viewport.scrollTop !== lastTop) setScrolling('vertical')
    if (viewport.scrollLeft !== lastLeft) setScrolling('horizontal')
  }
  lastTop = viewport.scrollTop
  lastLeft = viewport.scrollLeft
  update()
}

const context = Object.assign(base, {
  update: scheduleUpdate,
  handleScroll,
  markUserInteraction: () => (userInteracted = true),
})
provideScrollAreaContext(context)

const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null
watch(
  () =>
    [
      base.viewportEl.value,
      base.contentEl.value,
      base.scrollbarEls.vertical,
      base.scrollbarEls.horizontal,
      base.thumbEls.vertical,
      base.thumbEls.horizontal,
    ] as const,
  (elements) => {
    observer?.disconnect()
    for (const el of elements) if (el) observer?.observe(el)
    scheduleUpdate()
  },
  { flush: 'post', immediate: true },
)
watch([threshold, direction], scheduleUpdate)
onScopeDispose(() => observer?.disconnect())

const onPointerEnterOrMove = (event: PointerEvent) => {
  if (event.pointerType !== 'touch') base.hovering.value = true
}

const rootProps = computed(() =>
  mergeProps(
    {
      role: 'presentation',
      style: {
        position: 'relative',
        '--scroll-area-corner-width': `${base.cornerSize.width}px`,
        '--scroll-area-corner-height': `${base.cornerSize.height}px`,
      },
      onPointerenter: onPointerEnterOrMove,
      onPointermove: onPointerEnterOrMove,
      onPointerleave: () => (base.hovering.value = false),
    },
    base.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="base.state.value" />
  </Primitive>
</template>
