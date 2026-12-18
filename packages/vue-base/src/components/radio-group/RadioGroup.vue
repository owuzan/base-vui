<script setup lang="ts" generic="Value = unknown">
import { computed, ref, shallowRef, useAttrs } from 'vue'
import { useRovingFocus } from '../../internal/composite'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import {
  dataAttrs,
  mergeProps,
  useControllableState,
  visuallyHiddenInput,
  useParentScopeId,
} from '../../utils'
import { createChangeEventDetails, useFieldControl, type FieldState } from '../field'
import { useFieldsetContext } from '../fieldset/context'
import {
  provideRadioGroupContext,
  radioCollection,
  serializeRadioValue,
  type RadioGroupChangeEventDetails,
} from './context'

export interface RadioGroupProps<Value = unknown> extends PrimitiveProps {
  id?: string
  /** Name submitted with the form. The `Field.Root` name takes precedence. */
  name?: string
  /** Value of the checked radio (controlled). Use with `v-model`. */
  modelValue?: Value
  /** Value of the initially checked radio (uncontrolled). */
  defaultValue?: Value
  /** Id of the `<form>` the radios' hidden inputs belong to. */
  form?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

export interface RadioGroupState<Value = unknown> extends FieldState {
  readOnly: boolean
  required: boolean
  value: Value | undefined
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<RadioGroupProps<Value>>(), {
  as: 'div',
  modelValue: undefined,
  defaultValue: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: Value]
  valueChange: [value: Value, details: RadioGroupChangeEventDetails]
}>()

defineSlots<{ default?: (state: RadioGroupState<Value>) => unknown }>()

const attrs = useAttrs()
const scopeIdAttrs = useParentScopeId()
const fieldset = useFieldsetContext()
const { forwardRef, element } = useForwardElement()
const inputEl = shallowRef<HTMLInputElement | null>(null)
const collection = radioCollection.provideCollection()

const value = useControllableState<Value | undefined>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (v) => emit('update:modelValue', v as Value),
})

const checkedIndex = computed(() =>
  collection.items.value.findIndex((item) => Object.is(item.data.value, value.value)),
)

const field = useFieldControl({
  id: () => props.id,
  name: () => props.name,
  disabled: () => props.disabled,
  value: () => value.value ?? null,
  validationElement: inputEl,
  focusElement: () => {
    const elements = collection.elements.value
    return elements[checkedIndex.value] ?? elements[roving.first()]
  },
})

// Radio values come from `Radio.Root`, which is not tied to the group's type parameter.
function setValue(next: unknown, event: Event) {
  if (Object.is(next, value.value)) return false
  const details = createChangeEventDetails(event)
  emit('valueChange', next as Value, details)
  if (details.isCanceled) return false
  value.value = next as Value
  field.onValueChange()
  return true
}

const highlightedIndex = ref(-1)
const roving = useRovingFocus({
  items: () => collection.elements.value,
  highlightedIndex,
  orientation: 'both',
  loop: true,
  homeEnd: false,
  onNavigate: (index, event) => {
    if (props.readOnly) return
    const item = collection.items.value[index]
    if (item) setValue(item.data.value, event)
  },
})

function getTabIndex(index: number): 0 | -1 {
  const checked = checkedIndex.value
  const elements = collection.elements.value
  if (
    highlightedIndex.value < 0 &&
    checked >= 0 &&
    !elements[checked]?.hasAttribute('data-disabled')
  ) {
    return index === checked ? 0 : -1
  }
  return roving.getTabIndex(index)
}

provideRadioGroupContext({
  value: computed(() => value.value),
  name: field.name,
  form: computed(() => props.form),
  disabled: field.disabled,
  readOnly: computed(() => props.readOnly),
  required: computed(() => props.required),
  fieldState: field.state,
  setValue,
  getTabIndex,
  highlight: (index) => roving.highlight(index, { focus: false }),
  onFocus: field.onFocus,
  onBlur: field.onBlur,
})

const state = computed<RadioGroupState<Value>>(() => ({
  ...field.state.value,
  readOnly: props.readOnly,
  required: props.required,
  value: value.value,
}))

const representativeInput = computed(() => {
  const items = collection.items.value
  const item = items[checkedIndex.value] ?? items.find((entry) => !entry.data.disabled)
  return item?.data.input ?? null
})

defineExpose({ input: representativeInput, element })

const rootProps = computed(() =>
  mergeProps(
    scopeIdAttrs,
    {
      role: 'radiogroup',
      ...field.controlProps.value,
      'aria-labelledby': field.controlProps.value['aria-labelledby'] ?? fieldset?.legendId.value,
      'aria-required': props.required ? 'true' : undefined,
      'aria-disabled': field.disabled.value ? 'true' : undefined,
      'aria-readonly': props.readOnly ? 'true' : undefined,
      onKeydown: (event: KeyboardEvent) => {
        if (event.key === 'Enter') return
        roving.onKeydown(event)
      },
    },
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
  <input
    ref="inputEl"
    aria-hidden="true"
    tabindex="-1"
    :value="serializeRadioValue(value)"
    :required="required || undefined"
    :disabled="field.disabled.value || undefined"
    :style="visuallyHiddenInput"
  />
</template>
