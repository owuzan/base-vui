<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { TOAST_VIEWPORT_ATTRIBUTE } from '../../internal/layer'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import {
  contains,
  dataAttrs,
  getActiveElement,
  mergeProps,
  useEventListener,
  visuallyHidden,
} from '../../utils'
import { useToastProviderContext } from './context'
import { RenderNode } from './renderNode'

export type ToastViewportProps = PrimitiveProps

export interface ToastViewportState {
  expanded: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ToastViewportProps>(), { as: 'div' })
defineSlots<{ default?: (state: ToastViewportState) => unknown }>()

const attrs = useAttrs()
const ctx = useToastProviderContext('Viewport')
const { store } = ctx
const { forwardRef, element } = useForwardElement(store.viewport)

const toasts = computed(() => store.toasts.value)
const isEmpty = computed(() => toasts.value.length === 0)
const hasEndingToasts = computed(() =>
  toasts.value.some((toast) => toast.transitionStatus === 'ending'),
)
const highPriorityToasts = computed(() => toasts.value.filter((t) => t.priority === 'high'))
const showGuards = computed(() => !isEmpty.value && !!store.prevFocus.value)

const isFocusVisible = (el: Element | null) => {
  try {
    return !!el?.matches(':focus-visible')
  } catch {
    return true
  }
}

let markedReadyForMouseLeave = false
let touchActive = false

function flushMouseLeave() {
  if (hasEndingToasts.value || touchActive || !markedReadyForMouseLeave) return
  store.hovering.value = false
  markedReadyForMouseLeave = false
}
watch(hasEndingToasts, flushMouseLeave)

function onMouseenter() {
  store.hovering.value = true
  markedReadyForMouseLeave = false
}

function onMouseleave() {
  // Collapsing waits until closing toasts finish so the stack does not jump under the pointer.
  markedReadyForMouseLeave = true
  flushMouseLeave()
}

// Removing the toast under the pointer fires no mouseleave; the next mouseover outside does.
useEventListener(
  () => (ctx.expanded.value ? document : null),
  'mouseover',
  (event) => {
    if (store.hovering.value && !contains(element.value, event.target as Node | null)) {
      onMouseleave()
    }
  },
  true,
)

useEventListener(
  () => (isEmpty.value ? null : window),
  'keydown',
  (event: KeyboardEvent) => {
    if (event.key !== 'F6' || event.defaultPrevented || !element.value) return
    event.preventDefault()
    store.prevFocus.value = getActiveElement() as HTMLElement | null
    element.value.focus({ preventScroll: true })
  },
)

useEventListener(
  () => (isEmpty.value ? null : document),
  'pointerdown',
  (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return
    if (contains(element.value, event.target as Node | null)) return
    store.touchPaused.value = false
    store.hovering.value = false
    store.focused.value = false
  },
  true,
)

function onFocusGuard(event: FocusEvent) {
  const first =
    event.relatedTarget === element.value
      ? toasts.value.find((toast) => toast.transitionStatus !== 'ending' && !toast.limited)
      : undefined
  const target = first?.ref?.current
  if (target) target.focus()
  else store.restoreFocusToPrevElement()
}

function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented) return
  const isF6 = event.key === 'F6'
  // Keep F6 inside the viewport away from the global listener, which would refocus the viewport.
  if (isF6) event.stopPropagation()
  const shiftTabFromViewport =
    event.key === 'Tab' && event.shiftKey && event.target === element.value
  if (
    (isF6 || shiftTabFromViewport) &&
    store.prevFocus.value &&
    store.restoreFocusToPrevElement()
  ) {
    event.preventDefault()
  }
}

function onFocus() {
  if (store.focused.value) return
  const active = getActiveElement()
  if (contains(element.value, active) && isFocusVisible(active)) store.focused.value = true
}

function onBlur(event: FocusEvent) {
  if (!store.focused.value || contains(element.value, event.relatedTarget as Node | null)) return
  store.focused.value = false
}

function onPointerdown(event: PointerEvent) {
  store.recordPointerFocusOrigin()
  if (event.pointerType === 'touch') touchActive = true
}

function onPointerEnd(event: PointerEvent) {
  if (event.pointerType !== 'touch') return
  touchActive = false
  flushMouseLeave()
}

const state = computed<ToastViewportState>(() => ({ expanded: ctx.expanded.value }))

const rootProps = computed(() => {
  const frontmostHeight = toasts.value[0]?.height
  return mergeProps(
    {
      role: 'region',
      tabindex: -1,
      'aria-live': 'polite',
      'aria-atomic': 'false',
      'aria-relevant': 'additions text',
      'aria-label': 'Notifications',
      [TOAST_VIEWPORT_ATTRIBUTE]: '',
      style: {
        '--toast-frontmost-height': frontmostHeight ? `${frontmostHeight}px` : undefined,
      },
      onMouseenter,
      onMousemove: onMouseenter,
      onMouseleave,
      onFocusin: onFocus,
      onFocusout: onBlur,
      onClick: onFocus,
      onKeydown,
      onPointerdown,
      onPointerup: onPointerEnd,
      onPointercancel: onPointerEnd,
    },
    dataAttrs({ expanded: state.value.expanded }),
    attrs,
  )
})

const guardProps = {
  tabindex: 0,
  'aria-hidden': 'true' as const,
  'data-base-ui-focus-guard': '',
  style: visuallyHidden,
  onFocus: onFocusGuard,
}
</script>

<template>
  <span v-if="showGuards" v-bind="guardProps" />
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <span v-if="showGuards && !asChild" v-bind="guardProps" />
    <slot v-bind="state" />
    <span v-if="showGuards && !asChild" v-bind="guardProps" />
  </Primitive>
  <span v-if="showGuards" v-bind="guardProps" />
  <!-- Inside the exempt viewport so urgent announcements survive modal aria-hiding. -->
  <Teleport v-if="element && !store.focused.value && highPriorityToasts.length > 0" :to="element">
    <div :style="visuallyHidden">
      <div v-for="toast in highPriorityToasts" :key="toast.id" role="alert" aria-atomic="true">
        <div><RenderNode :node="toast.title" /></div>
        <div><RenderNode :node="toast.description" /></div>
      </div>
    </div>
  </Teleport>
</template>
