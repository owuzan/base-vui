<script setup lang="ts">
import { computed, onScopeDispose, useAttrs, watch } from 'vue'
import { useButton } from '../../internal/button'
import { useDirection } from '../../internal/direction'
import { useHandleTrigger, useRegisteredTrigger, type PopupHandle } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useAnimationFrame, useId, useTimeout } from '../../utils'
import { useMenubarCollectionItem } from '../menubar/context'
import { useMenuRootContext } from './context'
import { containsInMenuTree } from './useMenuRoot'

export interface MenuTriggerProps extends PrimitiveProps {
  id?: string
  /** Handle of the menu to open, for triggers rendered outside their `Menu.Root`. */
  handle?: PopupHandle<unknown>
  /** Data passed to the `Menu.Root` default slot while this trigger is the active one. */
  payload?: unknown
  /** Whether the component should ignore user interaction. */
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
  /** Whether the menu opens when the trigger is hovered. */
  openOnHover?: boolean
  /** How long to wait before opening the menu on hover, in ms. */
  delay?: number
  /** How long to wait before closing a hover-opened menu, in ms. */
  closeDelay?: number
}

export interface MenuTriggerState {
  /** Whether the menu is open and anchored to this trigger. */
  open: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuTriggerProps>(), {
  as: 'button',
  nativeButton: true,
  delay: 100,
  closeDelay: 0,
})
defineSlots<{ default?: (state: MenuTriggerState) => unknown }>()

const attrs = useAttrs()
const ctx = useMenuRootContext('Trigger')
const menubar = ctx.menubar
const direction = useDirection()
const { forwardRef, element } = useForwardElement()
const id = useId(() => props.id, 'menu-trigger')
useRegisteredTrigger(element, ctx.registerTrigger)
useHandleTrigger(
  ctx.store,
  element,
  () => id.value,
  () => props.payload,
)
// Before mount (and on the server) no trigger owns the menu, as in Base UI.
const isActive = computed(
  () => ctx.open.value && !!element.value && ctx.triggerEl.value === element.value,
)
watch(
  [id, () => !!element.value && ctx.triggerEl.value === element.value],
  ([value, active]) => {
    if (active || !ctx.triggerId.value) ctx.triggerId.value = value
  },
  { immediate: true },
)

const disabled = computed(() => props.disabled || ctx.disabled.value)
const { index } = menubar
  ? useMenubarCollectionItem(element, () => undefined)
  : { index: computed(() => -1) }

const buttonProps = useButton({
  disabled,
  native: () => props.nativeButton,
})

const hoverProps = ctx.hover.triggerProps(() => ({
  delay: props.delay,
  closeDelay: props.closeDelay,
  enabled: !!props.openOnHover && !disabled.value && !menubar,
}))

function press(event: MouseEvent, trigger: HTMLElement) {
  if (isActive.value) {
    if (ctx.openReason.value === 'trigger-hover') {
      ctx.openReason.value = 'trigger-press'
      return
    }
    ctx.setOpen(false, { reason: 'trigger-press', event, trigger })
  } else {
    ctx.setOpen(
      true,
      { reason: 'trigger-press', event, trigger },
      event.detail === 0 ? 'first' : undefined,
    )
  }
}

const allowMouseUpTimer = useTimeout()
const openFrame = useAnimationFrame()
let pressHandledOnMousedown = false

function onDocumentMouseup(event: MouseEvent) {
  allowMouseUpTimer.clear()
  ctx.allowMouseUpTrigger = false
  const trigger = element.value
  const target = event.target instanceof Node ? event.target : null
  if (!trigger || (target && (trigger.contains(target) || containsInMenuTree(ctx, target)))) return
  const rect = trigger.getBoundingClientRect()
  const { clientX: x, clientY: y } = event
  if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return
  ctx.closeAll({ reason: 'cancel-open', event })
}

function listenForRelease() {
  document.addEventListener('mouseup', onDocumentMouseup, { once: true })
}
const stopListening = () => document.removeEventListener('mouseup', onDocumentMouseup)
onScopeDispose(stopListening)

watch(
  () => isActive.value && ctx.openReason.value === 'trigger-hover',
  (hoverOpened) => (hoverOpened ? listenForRelease() : stopListening()),
)
watch(isActive, (active) => {
  if (!active) ctx.allowMouseUpTrigger = false
})

function onMousedown(event: MouseEvent) {
  if (disabled.value || event.button !== 0) return
  if (menubar && isActive.value) return
  const trigger = element.value ?? (event.currentTarget as HTMLElement)
  pressHandledOnMousedown = true
  if (!ctx.open.value) {
    allowMouseUpTimer.start(200, () => (ctx.allowMouseUpTrigger = true))
    listenForRelease()
  }
  openFrame.request(() => press(event, trigger))
}

function onClick(event: MouseEvent) {
  if (pressHandledOnMousedown) {
    pressHandledOnMousedown = false
    return
  }
  if (disabled.value) return
  press(event, element.value ?? (event.currentTarget as HTMLElement))
}

function onKeydown(event: KeyboardEvent) {
  pressHandledOnMousedown = false
  if (disabled.value) return
  const vertical = menubar?.orientation.value === 'vertical'
  const rtl = direction.value === 'rtl'
  const openFirst = vertical ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown'
  if (event.key === openFirst || (!vertical && event.key === 'ArrowUp')) {
    event.preventDefault()
    event.stopPropagation()
    const which = event.key === 'ArrowUp' ? 'last' : 'first'
    ctx.setOpen(
      true,
      { reason: 'list-navigation', event, trigger: element.value ?? undefined },
      which,
    )
  }
}

function onPointerenter(event: PointerEvent) {
  if (!menubar || disabled.value || ctx.open.value || event.pointerType === 'touch') return
  if (!menubar.hasOpenMenu.value) return
  ctx.setOpen(true, { reason: 'trigger-hover', event, trigger: element.value ?? undefined })
  element.value?.focus({ preventScroll: true })
}

function onFocus() {
  if (menubar && index.value >= 0) menubar.highlightedIndex.value = index.value
}

const state = computed<MenuTriggerState>(() => ({
  open: isActive.value,
  disabled: disabled.value,
}))

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    hoverProps,
    {
      id: id.value,
      role: menubar ? 'menuitem' : undefined,
      tabindex: menubar ? menubar.roving.getTabIndex(index.value) : undefined,
      'aria-haspopup': 'menu',
      'aria-expanded': isActive.value ? 'true' : 'false',
      'aria-controls': isActive.value ? ctx.popupId.value : undefined,
      onMousedown,
      onClick,
      onKeydown,
      onPointerenter,
      onFocus,
    },
    dataAttrs({
      popupOpen: isActive.value,
      pressed: isActive.value && ctx.openReason.value !== 'trigger-hover',
      disabled: disabled.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
