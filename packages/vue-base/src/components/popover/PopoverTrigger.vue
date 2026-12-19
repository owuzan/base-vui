<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { useHandleTrigger, useRegisteredTrigger, type PopupHandle } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { usePopoverRootContext } from './context'

export interface PopoverTriggerProps extends PrimitiveProps {
  id?: string
  /** Handle of the popover to open, for triggers rendered outside their `Root`. */
  handle?: PopupHandle<unknown>
  /** Data passed to the `Root` default slot while this trigger is the active one. */
  payload?: unknown
  /** Open the popover when the trigger is hovered. */
  openOnHover?: boolean
  /** Hover open delay in ms (with `openOnHover`). */
  delay?: number
  /** Hover close delay in ms (with `openOnHover`). */
  closeDelay?: number
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface PopoverTriggerState {
  open: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PopoverTriggerProps>(), {
  as: 'button',
  delay: 300,
  closeDelay: 0,
  nativeButton: true,
})
defineSlots<{ default?: (state: PopoverTriggerState) => unknown }>()

const attrs = useAttrs()
const ctx = usePopoverRootContext('Trigger')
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

const buttonProps = useButton({
  disabled: () => props.disabled,
  native: () => props.nativeButton,
})

const hoverProps = computed(() =>
  props.openOnHover && !props.disabled
    ? ctx.hover.triggerProps(() => ({ delay: props.delay, closeDelay: props.closeDelay }))
    : {},
)

function onClick(event: MouseEvent) {
  const el = element.value ?? (event.currentTarget as HTMLElement)
  ctx.hover.clear()
  if (isActive.value && ctx.openReason.value === 'trigger-hover' && ctx.isStickyOpen()) {
    ctx.openReason.value = 'trigger-press'
    return
  }
  ctx.setOpen(!isActive.value, 'trigger-press', event, el)
}

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    hoverProps.value,
    { onClick },
    {
      'aria-haspopup': 'dialog',
      'aria-expanded': isActive.value ? 'true' : 'false',
      'aria-controls': isActive.value ? ctx.popupId.value : undefined,
    },
    dataAttrs({
      popupOpen: isActive.value,
      pressed: isActive.value,
      disabled: props.disabled,
    }),
    { id: props.id },
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :open="isActive" :disabled="disabled" />
  </Primitive>
</template>
