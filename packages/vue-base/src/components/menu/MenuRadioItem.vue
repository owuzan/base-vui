<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import {
  provideMenuItemIndicatorContext,
  useMenuRadioGroupContext,
  useMenuRootContext,
} from './context'
import { useMenuItem } from './useMenuItem'

export interface MenuRadioItemProps extends PrimitiveProps {
  /** Value of the item, selected in the parent `Menu.RadioGroup` when pressed. */
  value: unknown
  label?: string
  disabled?: boolean
  /** Whether clicking the item closes the menu. */
  closeOnClick?: boolean
  nativeButton?: boolean
}

export interface MenuRadioItemState {
  checked: boolean
  highlighted: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuRadioItemProps>(), {
  as: 'div',
  closeOnClick: false,
  nativeButton: false,
})
defineSlots<{ default?: (state: MenuRadioItemState) => unknown }>()

const attrs = useAttrs()
const menu = useMenuRootContext('RadioItem')
const group = useMenuRadioGroupContext('RadioItem')
const { forwardRef, element } = useForwardElement()
const disabled = computed(() => props.disabled || group.disabled.value)
const checked = computed(() => Object.is(group.value.value, props.value))

const { highlighted, itemProps } = useMenuItem({
  menu,
  element,
  disabled: () => disabled.value,
  label: () => props.label,
  closeOnClick: () => props.closeOnClick,
  native: () => props.nativeButton,
  onActivate: (event) => group.setValue(props.value, event),
})

provideMenuItemIndicatorContext({ checked, disabled, highlighted })

const state = computed<MenuRadioItemState>(() => ({
  checked: checked.value,
  highlighted: highlighted.value,
  disabled: disabled.value,
}))

const rootProps = computed(() =>
  mergeProps(
    itemProps.value,
    { role: 'menuitemradio', 'aria-checked': checked.value ? 'true' : 'false' },
    dataAttrs({
      checked: checked.value,
      unchecked: !checked.value,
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
