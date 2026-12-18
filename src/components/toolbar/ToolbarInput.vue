<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useControllableState } from '../../utils'
import { useToolbarDisabled, useToolbarItem, type ToolbarOrientation } from './context'

export interface ToolbarInputProps extends PrimitiveProps {
  /** The input value (controlled). Use with `v-model`. */
  modelValue?: string | number | string[]
  /** The initial value (uncontrolled). */
  defaultValue?: string | number | string[]
  disabled?: boolean
  /** Whether the input stays focusable (and reachable with arrow keys) when disabled. */
  focusableWhenDisabled?: boolean
}

export interface ToolbarInputState {
  disabled: boolean
  focusable: boolean
  orientation: ToolbarOrientation
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ToolbarInputProps>(), {
  as: 'input',
  modelValue: undefined,
  defaultValue: undefined,
  focusableWhenDisabled: true,
})

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
defineSlots<{ default?: (state: ToolbarInputState) => unknown }>()

const attrs = useAttrs()
const { forwardRef, element } = useForwardElement()
const disabled = useToolbarDisabled('Input', () => props.disabled)
const item = useToolbarItem('Input', element, () => ({
  disabled: disabled.value,
  focusableWhenDisabled: props.focusableWhenDisabled,
}))

// Left unset when neither is given, so an `asChild` input (e.g. NumberField.Input) keeps its own value.
const managesValue = props.modelValue !== undefined || props.defaultValue !== undefined
const value = useControllableState<string | number | string[] | undefined>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (v) => emit('update:modelValue', String(v ?? '')),
})

function onInput(event: Event) {
  value.value = (event.target as HTMLInputElement).value
}

function preventWhenDisabled(event: Event) {
  if (disabled.value) event.preventDefault()
}

const state = computed<ToolbarInputState>(() => ({
  disabled: disabled.value,
  focusable: props.focusableWhenDisabled,
  orientation: item.root.orientation.value,
}))

const rootProps = computed(() => {
  const focusableDisabled = disabled.value && props.focusableWhenDisabled
  return mergeProps(
    {
      value: managesValue || props.modelValue !== undefined ? value.value : undefined,
      tabindex: item.tabindex.value,
      disabled: disabled.value && !props.focusableWhenDisabled ? true : undefined,
      readonly: focusableDisabled ? true : undefined,
      'aria-disabled': focusableDisabled ? 'true' : undefined,
      onInput,
      onFocus: item.onFocus,
      onClick: preventWhenDisabled,
      onPointerdown: preventWhenDisabled,
    },
    dataAttrs({
      orientation: item.root.orientation.value,
      disabled: disabled.value,
      focusable: props.focusableWhenDisabled,
    }),
    attrs,
  )
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
