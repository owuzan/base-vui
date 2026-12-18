<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { useDirection } from '../../internal/direction'
import { useRegisteredTrigger } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useId } from '../../utils'
import { useMenuRootContext } from './context'
import { useMenuItem } from './useMenuItem'
import { missingContextError } from '../../internal/context'

export interface MenuSubmenuTriggerProps extends PrimitiveProps {
  id?: string
  label?: string
  disabled?: boolean
  nativeButton?: boolean
  /** Whether the submenu opens when the trigger is hovered. */
  openOnHover?: boolean
  /** How long to wait before opening the submenu on hover, in ms. */
  delay?: number
  /** How long to wait before closing the submenu after the pointer leaves, in ms. */
  closeDelay?: number
}

export interface MenuSubmenuTriggerState {
  open: boolean
  highlighted: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuSubmenuTriggerProps>(), {
  as: 'div',
  nativeButton: false,
  openOnHover: true,
  delay: 100,
  closeDelay: 0,
})
defineSlots<{ default?: (state: MenuSubmenuTriggerState) => unknown }>()

const attrs = useAttrs()
const submenu = useMenuRootContext('SubmenuTrigger')
if (submenu.kind !== 'submenu' || !submenu.parent) {
  throw missingContextError('Menu', 'SubmenuTrigger', 'SubmenuRoot')
}
const parent = submenu.parent
const direction = useDirection()
const { forwardRef, element } = useForwardElement()
useRegisteredTrigger(element, submenu.registerTrigger)
const id = useId(() => props.id, 'menu-submenu-trigger')
watch(id, (value) => (submenu.triggerId.value = value), { immediate: true })

const disabled = computed(() => props.disabled || submenu.disabled.value)

const { highlighted, itemProps } = useMenuItem({
  menu: parent,
  element,
  disabled: () => disabled.value,
  label: () => props.label,
  closeOnClick: () => false,
  native: () => props.nativeButton,
  keepHighlight: () => submenu.open.value,
  activatesOnMouseUp: false,
  onActivate: (event) => {
    if (submenu.open.value && event.detail !== 0) {
      submenu.openReason.value = 'trigger-press'
      return
    }
    submenu.setOpen(
      true,
      { reason: 'trigger-press', event },
      event.detail === 0 ? 'first' : undefined,
    )
  },
})

const hoverProps = submenu.hover.triggerProps(() => ({
  delay: props.delay,
  closeDelay: props.closeDelay,
  enabled: props.openOnHover && !disabled.value,
}))

function onKeydown(event: KeyboardEvent) {
  if (disabled.value) return
  const vertical = parent.orientation.value === 'vertical'
  const openKey = vertical ? (direction.value === 'rtl' ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown'
  if (event.key !== openKey) return
  event.preventDefault()
  submenu.setOpen(true, { reason: 'list-navigation', event }, 'first')
}

const state = computed<MenuSubmenuTriggerState>(() => ({
  open: submenu.open.value,
  highlighted: highlighted.value,
  disabled: disabled.value,
}))

const rootProps = computed(() =>
  mergeProps(
    itemProps.value,
    hoverProps,
    {
      id: id.value,
      'aria-haspopup': 'menu',
      'aria-expanded': submenu.open.value ? 'true' : 'false',
      'aria-controls': submenu.open.value ? submenu.popupId.value : undefined,
      onKeydown,
    },
    dataAttrs({
      popupOpen: submenu.open.value,
      highlighted: highlighted.value,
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
