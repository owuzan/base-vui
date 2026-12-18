<script setup lang="ts">
import { computed, shallowRef, useAttrs, watch } from 'vue'
import { containsComposed, getEventTarget, mergeProps } from '../../utils'
import DialogViewport, {
  type DialogViewportProps,
  type DialogViewportState,
} from '../dialog/DialogViewport.vue'
import { useDrawerRootContext, useOptionalVirtualKeyboardContext } from './context'
import { useDrawerVirtualKeyboard } from './useDrawerVirtualKeyboard'

export type DrawerViewportProps = DialogViewportProps
export type DrawerViewportState = DialogViewportState

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DrawerViewportProps>(), { as: 'div' })
defineSlots<{ default?: (state: DrawerViewportState) => unknown }>()

const attrs = useAttrs()
const ctx = useDrawerRootContext('Viewport')
const keyboardContext = useOptionalVirtualKeyboardContext()
const viewport = shallowRef<{ element: HTMLElement | null } | null>(null)
const element = computed(() => viewport.value?.element ?? null)
const dialog = ctx.dialog
const keyboard = keyboardContext
  ? useDrawerVirtualKeyboard({
      rootElement: element,
      open: dialog.open,
      mounted: dialog.mounted,
      modal: dialog.modal,
      nestedDrawerOpen: computed(() => dialog.nestedOpenDialogCount.value > 0),
    })
  : null
function isTouchOnRangeInput(event: TouchEvent) {
  return event
    .composedPath()
    .some((target) => target instanceof HTMLInputElement && target.type === 'range')
}

let lastPointerType = ''
let ignoreNextTouchStartFromPen = false

function onPointerdown(event: PointerEvent) {
  lastPointerType = event.pointerType
  ignoreNextTouchStartFromPen = event.pointerType === 'pen'
}

function onPointerEnd(event: PointerEvent) {
  if (lastPointerType === event.pointerType) lastPointerType = ''
}

function resetPointerTracking() {
  lastPointerType = ''
  ignoreNextTouchStartFromPen = false
}

function onTouchstart(event: TouchEvent) {
  if (!keyboard) return
  // A pen contact also fires touch events; it is not a finger tap that should open the keyboard.
  if (lastPointerType === 'pen' && ignoreNextTouchStartFromPen) {
    ignoreNextTouchStartFromPen = false
    keyboard.onTouchCancel()
    return
  }
  if (!dialog.open.value || !dialog.mounted.value) return
  if (dialog.nestedOpenDialogCount.value > 0) return
  const touch = event.touches[0]
  if (!touch || isTouchOnRangeInput(event)) return
  const root = event.currentTarget as HTMLElement
  const target = getEventTarget(event)
  if (!containsComposed(root, target instanceof Element ? target : root)) return
  keyboard.onTouchStart(event)
}

function onTouchend(event: TouchEvent) {
  resetPointerTracking()
  keyboard?.onTouchEnd(event)
}

function onTouchcancel() {
  resetPointerTracking()
  keyboard?.onTouchCancel()
}

if (keyboardContext && keyboard) {
  watch(keyboard.inset, (value) => (keyboardContext.inset.value = value ?? 0))
}

// The capture-phase move listener sits on the viewport (non-passive, like Base UI's swipe
// handling), so a descendant that stops propagation cannot hide a drag from the tap tracking.
const keyboardProps = keyboard
  ? {
      onPointerdown,
      onPointerup: onPointerEnd,
      onPointercancel: onPointerEnd,
      onTouchstart,
      onTouchmoveCapture: keyboard.onTouchMove,
      onTouchend,
      onTouchcancel,
    }
  : {}
const viewportProps = computed(() =>
  mergeProps(keyboardProps, { 'data-nested-dialog-open': null }, attrs),
)
</script>

<template>
  <DialogViewport ref="viewport" :as="props.as" :as-child="props.asChild" v-bind="viewportProps">
    <template #default="state"><slot v-bind="state" /></template>
  </DialogViewport>
</template>
