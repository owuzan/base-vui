<script setup lang="ts">
import { computed, ref, shallowReactive, useAttrs, type ComputedRef } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { createChangeDetails, dataAttrs, mergeProps, useControllableState } from '../../utils'
import {
  provideMenuGroupContext,
  provideMenuRadioGroupContext,
  type MenuChangeDetails,
  noopPreventUnmountOnClose,
} from './context'
import { useMenuGroupHidden } from './useMenuItem'

export interface MenuRadioGroupProps extends PrimitiveProps {
  /** The selected value (controlled, use `v-model`). */
  modelValue?: unknown
  /** The initially selected value (uncontrolled). */
  defaultValue?: unknown
  /** Whether the group should ignore user interaction. */
  disabled?: boolean
}

export interface MenuRadioGroupState {
  value: unknown
  disabled: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuRadioGroupProps>(), {
  as: 'div',
  modelValue: undefined,
  defaultValue: undefined,
})
const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  valueChange: [value: unknown, details: MenuChangeDetails]
}>()
defineSlots<{ default?: (state: MenuRadioGroupState) => unknown }>()

const attrs = useAttrs()
const value = useControllableState<unknown>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next),
})
const labelId = ref<string | undefined>()
const group = provideMenuGroupContext({
  labelId,
  items: shallowReactive(new Set<ComputedRef<boolean>>()),
})
const hidden = useMenuGroupHidden(group)
provideMenuRadioGroupContext({
  value,
  disabled: computed(() => props.disabled),
  setValue: (next, event) => {
    if (Object.is(next, value.value)) return
    const details = createChangeDetails('item-press', event, { ...noopPreventUnmountOnClose })
    emit('valueChange', next, details)
    if (!details.isCanceled) value.value = next
  },
})

const rootProps = computed(() =>
  mergeProps(
    { role: 'group', 'aria-labelledby': labelId.value, hidden: hidden.value || undefined },
    dataAttrs({ disabled: props.disabled }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot :value="value" :disabled="disabled" />
  </Primitive>
</template>
