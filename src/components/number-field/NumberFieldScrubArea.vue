<script setup lang="ts">
import { computed, onScopeDispose, ref, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useEventListener, useTimeout } from '../../utils'
import {
  provideNumberFieldScrubAreaContext,
  useNumberFieldRootContext,
  type NumberFieldScrubAreaState,
} from './context'
import { platform } from '../../internal/platform'

export interface NumberFieldScrubAreaProps extends PrimitiveProps {
  /** Pointer movement axis that changes the value. */
  direction?: 'horizontal' | 'vertical'
  /** Pixels the pointer must move before the value changes by one step. */
  pixelSensitivity?: number
  /** Distance from the press point at which the virtual cursor wraps (default: viewport). */
  teleportDistance?: number
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<NumberFieldScrubAreaProps>(), {
  as: 'span',
  direction: 'horizontal',
  pixelSensitivity: 2,
  teleportDistance: undefined,
})

defineSlots<{ default?: (state: NumberFieldScrubAreaState) => unknown }>()

const attrs = useAttrs()
const ctx = useNumberFieldRootContext('ScrubArea')
const { forwardRef, element } = useForwardElement()
const isTouchInput = ref(false)
const isPointerLockDenied = ref(false)
const cursorPosition = ref({ x: 0, y: 0 })

provideNumberFieldScrubAreaContext({
  scrubbing: ctx.scrubbing,
  isTouchInput,
  isPointerLockDenied,
  cursorPosition,
  direction: computed(() => props.direction),
})

let origin = { x: 0, y: 0 }
let last = { x: 0, y: 0 }
let accumulated = 0
let moved = false
let pressTarget: EventTarget | null = null
let nativeClickReceived = false
let cleanup: (() => void) | undefined
const clickTimeout = useTimeout()

function wrap(value: number, center: number, viewport: number) {
  if (props.teleportDistance != null) {
    const distance = props.teleportDistance
    if (value > center + distance) return center - distance
    if (value < center - distance) return center + distance
    return value
  }
  return ((value % viewport) + viewport) % viewport
}

function onMove(event: PointerEvent) {
  const el = element.value
  if (!el) return
  const locked = el.ownerDocument.pointerLockElement === el
  const dx = locked ? event.movementX : event.clientX - last.x
  const dy = locked ? event.movementY : event.clientY - last.y
  last = { x: event.clientX, y: event.clientY }

  const win = el.ownerDocument.defaultView ?? window
  cursorPosition.value = {
    x: wrap(cursorPosition.value.x + dx, origin.x, win.innerWidth),
    y: wrap(cursorPosition.value.y + dy, origin.y, win.innerHeight),
  }

  accumulated += props.direction === 'vertical' ? -dy : dx
  const steps = Math.trunc(accumulated / props.pixelSensitivity)
  if (!steps) return
  moved = true
  accumulated -= steps * props.pixelSensitivity
  ctx.syncInputValue()
  ctx.incrementValue(steps > 0 ? 1 : -1, 'scrub', event, { steps: Math.abs(steps) })
}

function stop(event?: Event) {
  cleanup?.()
  cleanup = undefined
  if (!ctx.scrubbing.value) return
  ctx.scrubbing.value = false
  const doc = element.value?.ownerDocument
  if (doc?.pointerLockElement === element.value) doc?.exitPointerLock()
  ctx.commitValue('scrub', event)
  // A press without movement still clicks what is under the pointer (e.g. a label). Pointer lock
  // retargets the native click, so synthesize one unless it arrives within the same task.
  const target = pressTarget
  if (!moved && target && event?.type === 'pointerup') {
    clickTimeout.start(0, () => {
      if (!nativeClickReceived) {
        target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      }
    })
  }
  pressTarget = null
}

function onPointerdown(event: PointerEvent) {
  if (event.button !== 0 || ctx.disabled.value || ctx.readOnly.value) return
  const el = event.currentTarget as HTMLElement
  event.preventDefault()
  isTouchInput.value = event.pointerType === 'touch'
  isPointerLockDenied.value = false
  origin = { x: event.clientX, y: event.clientY }
  last = origin
  cursorPosition.value = origin
  accumulated = 0
  moved = false
  nativeClickReceived = false
  clickTimeout.clear()
  pressTarget = event.target
  ctx.scrubbing.value = true

  if (event.pointerType === 'mouse') ctx.focusInput()
  if (!isTouchInput.value && !platform.webkit) {
    try {
      const result = el.requestPointerLock?.() as Promise<void> | undefined
      result?.catch?.(() => {
        isPointerLockDenied.value = true
      })
    } catch {
      isPointerLockDenied.value = true
    }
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

onScopeDispose(() => stop())

useEventListener(
  element,
  'touchstart',
  (event: TouchEvent) => {
    if (!ctx.disabled.value && !ctx.readOnly.value && event.touches.length === 1) {
      event.preventDefault()
    }
  },
  { passive: false },
)

const scrubProps = computed(() =>
  mergeProps(
    {
      role: 'presentation',
      style: { touchAction: 'none', WebkitUserSelect: 'none', userSelect: 'none' },
      onPointerdown,
      onClickCapture: () => {
        nativeClickReceived = true
      },
    },
    ctx.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="scrubProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
