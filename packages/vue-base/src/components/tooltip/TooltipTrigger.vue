<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useHandleTrigger, useRegisteredTrigger, type PopupHandle } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { contains } from '../../utils/dom'
import { useTimeout } from '../../utils/useTimeout'
import { useTooltipRootContext } from './context'

export interface TooltipTriggerProps extends PrimitiveProps {
  id?: string
  /** Handle of the tooltip to open, for triggers rendered outside their `Root`. */
  handle?: PopupHandle<unknown>
  /** Data passed to the `Root` default slot while this trigger is the active one. */
  payload?: unknown
  /** Open delay in ms. Defaults to the Provider's `delay`, or 600. */
  delay?: number
  /** Close delay in ms. Defaults to the Provider's `closeDelay`, or 0. */
  closeDelay?: number
  /** Close the tooltip when the trigger is clicked. */
  closeOnClick?: boolean
  /** Prevents this trigger from opening the tooltip (the element itself stays enabled). */
  disabled?: boolean
}

export interface TooltipTriggerState {
  open: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<TooltipTriggerProps>(), {
  as: 'button',
  delay: undefined,
  closeDelay: undefined,
  closeOnClick: true,
})
defineSlots<{ default?: (state: TooltipTriggerState) => unknown }>()

const attrs = useAttrs()
const ctx = useTooltipRootContext('Trigger')
const { forwardRef, element } = useForwardElement()

useRegisteredTrigger(element, ctx.registerTrigger)
useHandleTrigger(
  ctx.store,
  element,
  () => props.id,
  () => props.payload,
)

// Before mount (and on the server) no trigger owns the popup, as in Base UI.
const isActive = computed(
  () => ctx.open.value && !!element.value && ctx.anchorTrigger.value === element.value,
)
const enabled = () => !props.disabled && !ctx.disabled()

const openDelay = () =>
  ctx.provider?.isInstantPhase(ctx.member) ? 0 : (props.delay ?? ctx.provider?.delay() ?? 600)

const hoverProps = ctx.hover.triggerProps(() => ({
  enabled: enabled(),
  delay: openDelay(),
  closeDelay: props.closeDelay ?? ctx.provider?.closeDelay() ?? 0,
}))
const focusProps = ctx.hover.focusProps(() => ({ enabled: enabled() }))

function onClick(event: MouseEvent) {
  if (!props.closeOnClick) return
  ctx.hover.clear()
  if (ctx.open.value) ctx.setOpen(false, 'trigger-press', event)
}

const TOOLTIP_TRIGGER_IDENTIFIER = 'data-base-ui-tooltip-trigger'
const nestedOpenTimer = useTimeout()
let nestedTriggerHovered = false
let pointerType: string | undefined

function isNestedTriggerTarget(target: EventTarget | null) {
  const el = element.value
  const nearest =
    target instanceof Element ? target.closest(`[${TOOLTIP_TRIGGER_IDENTIFIER}]`) : null
  return !!nearest && nearest !== el && contains(el, nearest)
}

function onMouseover(event: MouseEvent) {
  const el = element.value
  const wasNestedTriggerHovered = nestedTriggerHovered
  nestedTriggerHovered = isNestedTriggerTarget(event.target)
  if (nestedTriggerHovered) {
    ctx.hover.cancelPendingOpen()
    nestedOpenTimer.clear()
    if (ctx.open.value && ctx.openReason.value === 'trigger-hover')
      ctx.setOpen(false, 'trigger-hover', event)
    return
  }
  if (
    !wasNestedTriggerHovered ||
    !el ||
    !contains(el, event.target as Node | null) ||
    !enabled() ||
    ctx.open.value ||
    pointerType === 'touch'
  )
    return
  const open = () => {
    if (!nestedTriggerHovered && enabled() && !ctx.open.value)
      ctx.setOpen(true, 'trigger-hover', event, el)
  }
  const delay = openDelay()
  if (delay === 0) {
    nestedOpenTimer.clear()
    open()
  } else nestedOpenTimer.start(delay, open)
}

function onMouseleave() {
  nestedTriggerHovered = false
  nestedOpenTimer.clear()
  pointerType = undefined
}

function onPointerdown(event: PointerEvent) {
  pointerType = event.pointerType
}

function onPointermove(event: PointerEvent) {
  if (ctx.trackCursorAxis() !== 'none') ctx.setCursor(event.clientX, event.clientY)
}

const rootProps = computed(() =>
  mergeProps(
    { type: props.as === 'button' && !props.asChild ? 'button' : undefined },
    hoverProps,
    focusProps,
    {
      onClick,
      onPointermove,
      onPointerdown,
      onMouseover,
      onMouseleave,
      onPointerenter: (event: PointerEvent) => {
        pointerType = event.pointerType
        onPointermove(event)
      },
    },
    { 'aria-describedby': isActive.value ? ctx.popupId.value : undefined },
    dataAttrs({ popupOpen: isActive.value, triggerDisabled: !enabled() }),
    { id: props.id, [TOOLTIP_TRIGGER_IDENTIFIER]: enabled() ? '' : undefined },
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :open="isActive" :disabled="!enabled()" />
  </Primitive>
</template>
