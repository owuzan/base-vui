<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { createChangeDetails, dataAttrs, mergeProps, useControllableState } from '../../utils'
import {
  provideMenuItemIndicatorContext,
  useMenuRootContext,
  type MenuChangeDetails,
  noopPreventUnmountOnClose,
} from './context'
import { useMenuItem } from './useMenuItem'

export interface MenuCheckboxItemProps extends PrimitiveProps {
  /** Whether the item is ticked (controlled, use `v-model:checked`). */
  checked?: boolean
  /** Whether the item is initially ticked (uncontrolled). */
  defaultChecked?: boolean
  label?: string
  disabled?: boolean
  /** Whether clicking the item closes the menu. */
  closeOnClick?: boolean
  nativeButton?: boolean
}

export interface MenuCheckboxItemState {
  checked: boolean
  highlighted: boolean
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuCheckboxItemProps>(), {
  as: 'div',
  checked: undefined,
  defaultChecked: false,
  closeOnClick: false,
  nativeButton: false,
})
const emit = defineEmits<{
  'update:checked': [checked: boolean]
  checkedChange: [checked: boolean, details: MenuChangeDetails]
}>()
defineSlots<{ default?: (state: MenuCheckboxItemState) => unknown }>()

const attrs = useAttrs()
const menu = useMenuRootContext('CheckboxItem')
const { forwardRef, element } = useForwardElement()
const checked = useControllableState({
  prop: () => props.checked,
  defaultProp: props.defaultChecked,
  onChange: (value) => emit('update:checked', value),
})

const { highlighted, itemProps } = useMenuItem({
  menu,
  element,
  disabled: () => props.disabled,
  label: () => props.label,
  closeOnClick: () => props.closeOnClick,
  native: () => props.nativeButton,
  onActivate: (event) => {
    const next = !checked.value
    const details = createChangeDetails('item-press', event, { ...noopPreventUnmountOnClose })
    emit('checkedChange', next, details)
    if (!details.isCanceled) checked.value = next
  },
})

provideMenuItemIndicatorContext({
  checked: computed(() => checked.value),
  disabled: computed(() => props.disabled),
  highlighted,
})

const state = computed<MenuCheckboxItemState>(() => ({
  checked: checked.value,
  highlighted: highlighted.value,
  disabled: props.disabled,
}))

const rootProps = computed(() =>
  mergeProps(
    itemProps.value,
    { role: 'menuitemcheckbox', 'aria-checked': checked.value ? 'true' : 'false' },
    dataAttrs({
      checked: checked.value,
      unchecked: !checked.value,
      highlighted: highlighted.value,
      disabled: props.disabled,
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
