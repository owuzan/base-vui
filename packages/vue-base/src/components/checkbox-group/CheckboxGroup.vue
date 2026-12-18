<script setup lang="ts">
import { computed, ref, shallowReactive, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useControllableState } from '../../utils'
import { createChangeEventDetails, useFieldControl, type FieldState } from '../field'
import {
  provideCheckboxGroupContext,
  type CheckboxGroupChangeEventDetails,
  type CheckboxGroupChild,
} from './context'

export interface CheckboxGroupProps extends PrimitiveProps {
  id?: string
  /** Values of the checked checkboxes (controlled). Use with `v-model`. */
  modelValue?: string[]
  /** Values of the initially checked checkboxes (uncontrolled). */
  defaultValue?: string[]
  /** Values of every checkbox in the group. Required for a parent checkbox. */
  allValues?: string[]
  /** Whether the group and all its checkboxes should ignore user interaction. */
  disabled?: boolean
}

export interface CheckboxGroupState extends FieldState {
  value: string[]
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CheckboxGroupProps>(), {
  as: 'div',
  modelValue: undefined,
  defaultValue: () => [],
  allValues: () => [],
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  valueChange: [value: string[], details: CheckboxGroupChangeEventDetails]
}>()

defineSlots<{ default?: (state: CheckboxGroupState) => unknown }>()

const attrs = useAttrs()
const { forwardRef, element } = useForwardElement()

const value = useControllableState<string[]>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (v) => emit('update:modelValue', v),
})

const field = useFieldControl({
  id: () => props.id,
  disabled: () => props.disabled,
  value: () => value.value,
  focusElement: () =>
    element.value?.querySelector<HTMLElement>('[role="checkbox"]:not([aria-disabled="true"])'),
})

const children = shallowReactive(new Set<CheckboxGroupChild>())
const allValues = computed(() => props.allValues)

// Parent checkbox cycle (Base UI): mixed -> all on -> all off -> back to the last partial selection.
const partialValue = ref<string[]>([...value.value])
const parentStatus = ref<'mixed' | 'on' | 'off'>('mixed')

const isChildDisabled = (v: string) =>
  [...children].some((child) => child.value() === v && child.disabled())

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((v) => b.includes(v))

function commit(next: string[], event: Event, shared?: CheckboxGroupChangeEventDetails) {
  const details = shared ?? createChangeEventDetails(event)
  emit('valueChange', next, details)
  if (details.isCanceled) return false
  value.value = next
  field.onValueChange()
  return true
}

function setItemChecked(
  itemValue: string,
  checked: boolean,
  event: Event,
  details?: CheckboxGroupChangeEventDetails,
) {
  const rest = value.value.filter((v) => v !== itemValue)
  const next = checked ? [...rest, itemValue] : rest
  if (!commit(next, event, details)) return false
  partialValue.value = next
  parentStatus.value = 'mixed'
  return true
}

function toggleParent(event: Event, details?: CheckboxGroupChangeEventDetails) {
  const current = value.value
  const all = allValues.value.filter((v) => !isChildDisabled(v) || current.includes(v))
  const none = allValues.value.filter((v) => isChildDisabled(v) && current.includes(v))
  const partial = partialValue.value
  const allOnOrOff = partial.length === 0 || sameSet(partial, all) || sameSet(partial, none)

  let next: string[]
  let status = parentStatus.value
  if (allOnOrOff) {
    next = sameSet(current, all) ? none : all
  } else if (status === 'mixed') {
    next = all
    status = 'on'
  } else if (status === 'on') {
    next = none
    status = 'off'
  } else {
    next = partial
    status = 'mixed'
  }
  if (!commit(next, event, details)) return false
  parentStatus.value = status
  return true
}

provideCheckboxGroupContext({
  value: computed(() => value.value),
  allValues,
  disabled: field.disabled,
  name: field.name,
  fieldState: field.state,
  setItemChecked,
  toggleParent,
  registerChild: (child) => {
    children.add(child)
    return () => children.delete(child)
  },
  childIds: computed(() =>
    allValues.value
      .map((v) => [...children].find((child) => child.value() === v)?.id())
      .filter((id): id is string => !!id),
  ),
  onFocus: field.onFocus,
  onBlur: field.onBlur,
})

const state = computed<CheckboxGroupState>(() => ({
  ...field.state.value,
  value: value.value,
}))

const rootProps = computed(() =>
  mergeProps(
    { role: 'group', ...field.controlProps.value },
    field.stateAttrs.value,
    dataAttrs({ disabled: field.disabled.value }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
