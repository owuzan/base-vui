<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { useButton } from '../../internal/button'
import { useDirection } from '../../internal/direction'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, focusElement, getTabbables, mergeProps } from '../../utils'
import { useNavigationMenuItemContext, useNavigationMenuRootContext } from './context'
import { useListItem } from './useListItem'

export interface NavigationMenuTriggerProps extends PrimitiveProps {
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>` via `as`/`asChild`. */
  nativeButton?: boolean
}

export interface NavigationMenuTriggerState {
  open: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<NavigationMenuTriggerProps>(), {
  as: 'button',
  nativeButton: true,
})
defineSlots<{ default?: (state: NavigationMenuTriggerState) => unknown }>()

const attrs = useAttrs()
const root = useNavigationMenuRootContext('Trigger')
const item = useNavigationMenuItemContext('Trigger')
const direction = useDirection()
const { forwardRef, element } = useForwardElement()
const listItem = useListItem(element)

watch(
  [element, item.value],
  ([el, value], _, onCleanup) => {
    if (el) onCleanup(root.registerTrigger(value, el))
  },
  { immediate: true },
)

const buttonProps = useButton({
  disabled: () => props.disabled,
  native: () => props.nativeButton,
})

function openKey() {
  if (root.orientation.value === 'horizontal') return 'ArrowDown'
  return direction.value === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
}

function onKeydown(event: KeyboardEvent) {
  const el = element.value
  if (!el || props.disabled) return
  if (event.key === openKey()) {
    event.preventDefault()
    root.setValue(item.value.value, { reason: 'list-navigation', event, trigger: el })
    root.requestContentFocus()
    return
  }
  if (event.key === 'Tab' && !event.shiftKey && item.open.value && root.popupEl.value) {
    const first = getTabbables(root.activeContent.value)[0]
    if (first && focusElement(first)) event.preventDefault()
  }
}

const state = computed<NavigationMenuTriggerState>(() => ({
  open: item.open.value,
  disabled: props.disabled,
}))

const triggerProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      'aria-expanded': item.open.value ? 'true' : 'false',
      'aria-controls': item.open.value ? item.contentId.value : undefined,
      onPointerenter: (event: PointerEvent) => {
        if (!props.disabled) root.onTriggerEnter(item.value.value, element.value!, event)
      },
      onPointerleave: (event: PointerEvent) => root.onTriggerLeave(event),
      onClick: (event: MouseEvent) => {
        if (!props.disabled) root.onTriggerClick(item.value.value, element.value!, event)
      },
      onKeydown,
      onFocus: listItem.onFocus,
    },
    dataAttrs({
      popupOpen: item.open.value,
      pressed: item.open.value && root.openReason.value === 'trigger-press',
      disabled: props.disabled,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="triggerProps">
    <slot v-bind="state" />
  </Primitive>
</template>
