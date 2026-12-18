<script setup lang="ts">
import { computed, onScopeDispose, useAttrs, watch } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { clamp, contains, mergeProps, roundValueToStep } from '../../utils'
import { useSliderRootContext, type SliderControlState } from './context'
import { closestThumbIndex } from './values'

export type SliderControlProps = PrimitiveProps

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<SliderControlProps>(), { as: 'div' })

defineSlots<{ default?: (state: SliderControlState) => unknown }>()

const attrs = useAttrs()
const ctx = useSliderRootContext('Control')
const { forwardRef, element } = useForwardElement()

watch(
  element,
  (el) => {
    ctx.controlEl.value = el
  },
  { immediate: true },
)

// Pointer moves after which a press counts as a drag (`data-dragging`).
const INTENTIONAL_DRAG_COUNT_THRESHOLD = 2

let offset = 0
let moved = false
let moveCount = 0
let pressing = false
let cleanup: (() => void) | undefined

const vertical = () => ctx.orientation.value === 'vertical'

function axisPosition(event: PointerEvent) {
  return vertical() ? event.clientY : event.clientX
}

function valueFromPointer(event: PointerEvent) {
  const el = element.value
  if (!el) return null
  const rect = el.getBoundingClientRect()
  const inset = ctx.thumbAlignment.value === 'center' ? 0 : ctx.thumbSize.value / 2
  const length = (vertical() ? rect.height : rect.width) - inset * 2
  if (length <= 0) return null
  const position = axisPosition(event) - offset
  let ratio = vertical()
    ? (rect.bottom - inset - position) / length
    : (position - rect.left - inset) / length
  if (!vertical() && ctx.isRtl.value) ratio = 1 - ratio
  const min = ctx.min.value
  const max = ctx.max.value
  return clamp(
    roundValueToStep(min + clamp(ratio, 0, 1) * (max - min), ctx.step.value, min),
    min,
    max,
  )
}

function focusThumb(index: number) {
  ctx.thumbs.value[index]?.data.input?.focus({ preventScroll: true })
}

function stop(event?: Event) {
  cleanup?.()
  cleanup = undefined
  if (!pressing) return
  pressing = false
  ctx.dragging.value = false
  ctx.setActiveThumb(-1)
  ctx.commitValue(moved ? 'drag' : 'track-press', event)
}

function onMove(event: PointerEvent) {
  const value = valueFromPointer(event)
  if (value === null) return
  moved = true
  moveCount += 1
  if (moveCount > INTENTIONAL_DRAG_COUNT_THRESHOLD) ctx.dragging.value = true
  const index = ctx.setThumbValue(ctx.activeThumbIndex.value, value, 'drag', event)
  if (index !== ctx.activeThumbIndex.value) ctx.setActiveThumb(index)
  focusThumb(index)
}

function onPointerdown(event: PointerEvent) {
  if (event.button !== 0 || ctx.disabled.value) return
  const thumbs = ctx.thumbs.value
  const target = event.target as Node
  const pressedThumb = thumbs.findIndex((thumb) => contains(thumb.element, target))
  if (pressedThumb !== -1 && thumbs[pressedThumb].data.disabled) return

  event.preventDefault()
  offset = 0
  moved = false
  moveCount = 0
  let index = pressedThumb

  if (pressedThumb !== -1) {
    const rect = thumbs[pressedThumb].element.getBoundingClientRect()
    const center = vertical() ? rect.top + rect.height / 2 : rect.left + rect.width / 2
    offset = axisPosition(event) - center
  } else {
    const value = valueFromPointer(event)
    if (value === null) return
    index = closestThumbIndex(
      ctx.values.value,
      value,
      ctx.values.value.map((_, i) => !thumbs[i]?.data.disabled),
    )
    if (index === -1) return
    index = ctx.setThumbValue(index, value, 'track-press', event)
  }

  ctx.setActiveThumb(index)
  pressing = true
  focusThumb(index)

  const el = event.currentTarget as HTMLElement
  try {
    el.setPointerCapture(event.pointerId)
  } catch {
    // Synthetic or already released pointers cannot be captured; document listeners still work.
  }
  const doc = el.ownerDocument
  const onUp = (e: Event) => stop(e)
  doc.addEventListener('pointermove', onMove)
  doc.addEventListener('pointerup', onUp)
  doc.addEventListener('pointercancel', onUp)
  cleanup = () => {
    doc.removeEventListener('pointermove', onMove)
    doc.removeEventListener('pointerup', onUp)
    doc.removeEventListener('pointercancel', onUp)
  }
}

onScopeDispose(() => cleanup?.())

const controlProps = computed(() =>
  mergeProps({ style: { touchAction: 'none' }, onPointerdown }, ctx.stateAttrs.value, attrs),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="controlProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
