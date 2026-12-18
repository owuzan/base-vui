<script setup lang="ts">
import { computed, onScopeDispose, useAttrs } from 'vue'
import { useRegisteredTrigger } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useTimeout } from '../../utils'
import { useMenuRootContext } from '../menu/context'
import { containsInMenuTree } from '../menu/useMenuRoot'
import { useContextMenuRootContext } from './context'

export type ContextMenuTriggerProps = PrimitiveProps

export interface ContextMenuTriggerState {
  open: boolean
}

const LONG_PRESS_DELAY = 500
const LONG_PRESS_TOLERANCE = 10
const TOUCH_ANCHOR_SIZE = 10

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ContextMenuTriggerProps>(), { as: 'div' })
defineSlots<{ default?: (state: ContextMenuTriggerState) => unknown }>()

const attrs = useAttrs()
const ctx = useMenuRootContext('Trigger')
const contextMenu = useContextMenuRootContext('Trigger')
const { forwardRef, element } = useForwardElement()
useRegisteredTrigger(element, ctx.registerTrigger)

const longPress = useTimeout()
const allowMouseUpTimer = useTimeout()
let touchStart: { x: number; y: number } | null = null
let allowMouseUp = false

function onDocumentMouseup(event: MouseEvent) {
  ctx.allowMouseUpTrigger = false
  if (!allowMouseUp) return
  allowMouseUpTimer.clear()
  allowMouseUp = false
  const target = event.target instanceof Node ? event.target : null
  if (target && containsInMenuTree(ctx, target)) return
  ctx.setOpen(false, { reason: 'cancel-open', event })
}
const stopListening = () => document.removeEventListener('mouseup', onDocumentMouseup)
onScopeDispose(stopListening)

function openAt(x: number, y: number, event: MouseEvent | TouchEvent) {
  if (ctx.disabled.value) return
  contextMenu.point.value = { x, y, size: event.type.startsWith('touch') ? TOUCH_ANCHOR_SIZE : 0 }
  contextMenu.initialCursorPoint = { x, y }
  allowMouseUp = false
  ctx.setOpen(true, { reason: 'trigger-press', event })
  allowMouseUpTimer.start(LONG_PRESS_DELAY, () => (allowMouseUp = true))
}

function onContextmenu(event: MouseEvent) {
  if (ctx.disabled.value) return
  ctx.allowMouseUpTrigger = true
  event.preventDefault()
  event.stopPropagation()
  longPress.clear()
  openAt(event.clientX, event.clientY, event)
  stopListening()
  document.addEventListener('mouseup', onDocumentMouseup, { once: true })
}

function cancelLongPress() {
  touchStart = null
  longPress.clear()
}

function onTouchstart(event: TouchEvent) {
  if (ctx.disabled.value) return cancelLongPress()
  ctx.allowMouseUpTrigger = false
  if (event.touches.length !== 1) return cancelLongPress()
  event.stopPropagation()
  const touch = event.touches[0]!
  const start = { x: touch.clientX, y: touch.clientY }
  touchStart = start
  longPress.start(LONG_PRESS_DELAY, () => openAt(start.x, start.y, event))
}

function onTouchmove(event: TouchEvent) {
  if (event.touches.length !== 1) return cancelLongPress()
  if (!touchStart) return
  const touch = event.touches[0]!
  const dx = Math.abs(touch.clientX - touchStart.x)
  const dy = Math.abs(touch.clientY - touchStart.y)
  if (dx > LONG_PRESS_TOLERANCE || dy > LONG_PRESS_TOLERANCE) cancelLongPress()
}

const rootProps = computed(() =>
  mergeProps(
    {
      onContextmenu,
      onTouchstart,
      onTouchmove,
      onTouchend: cancelLongPress,
      onTouchcancel: cancelLongPress,
      style: { WebkitTouchCallout: 'none' },
    },
    dataAttrs({ popupOpen: ctx.open.value, pressed: ctx.open.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :open="ctx.open.value" />
  </Primitive>
</template>
