<script setup lang="ts" generic="Value = unknown">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useId, useParentScopeId } from '../../utils'
import { useCheckableControl } from '../checkbox/useCheckableControl'
import { fieldStateAttrs, useFieldItemContext, useFieldLabelable } from '../field'
import { radioCollection, serializeRadioValue, useRadioGroupContext } from '../radio-group/context'
import { provideRadioRootContext, type RadioRootState } from './context'

export interface RadioRootProps<Value = unknown> extends PrimitiveProps {
  /** Id of the hidden input, which `Field.Label` points at. With `nativeButton`, the root's id. */
  id?: string
  /** The value selected in the `RadioGroup` when this radio is checked. */
  value: Value
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** Set to `true` when rendering a native `<button>` via `as`/`asChild`. */
  nativeButton?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<RadioRootProps<Value>>(), {
  as: 'span',
  nativeButton: false,
})

defineSlots<{ default?: (state: RadioRootState) => unknown }>()

const attrs = useAttrs()
const scopeIdAttrs = useParentScopeId()
const group = useRadioGroupContext()
const fieldItem = useFieldItemContext()
const labelable = fieldItem ? useFieldLabelable({ id: () => props.id }) : null
const fallbackId = useId(() => props.id, 'base-ui-radio')

const checked = computed(() => Object.is(group.value.value, props.value))
const disabled = computed(
  () => !!props.disabled || group.disabled.value || !!fieldItem?.disabled.value,
)
const readOnly = computed(() => !!props.readOnly || group.readOnly.value)
const required = computed(() => !!props.required || group.required.value)

const control = useCheckableControl({
  role: 'radio',
  checked: () => checked.value,
  disabled: () => disabled.value,
  readOnly: () => readOnly.value,
  required: () => required.value,
  nativeButton: () => props.nativeButton,
  tabIndex: () => group.getTabIndex(index.value),
  onToggle: (event) => group.setValue(props.value, event),
  onFocus: () => {
    group.highlight(index.value)
    group.onFocus()
  },
  onBlur: group.onBlur,
})

const { index } = radioCollection.useCollectionItem(control.rootEl, () => ({
  value: props.value,
  input: control.inputEl.value,
  disabled: disabled.value,
}))

const fieldState = computed(() => ({ ...group.fieldState.value, disabled: disabled.value }))

const state = computed<RadioRootState>(() => ({
  ...fieldState.value,
  checked: checked.value,
  readOnly: readOnly.value,
  required: required.value,
}))

const stateAttrs = computed(() => ({
  ...fieldStateAttrs(fieldState.value),
  ...dataAttrs({
    checked: checked.value,
    unchecked: !checked.value,
    readonly: readOnly.value,
    required: required.value,
  }),
}))

provideRadioRootContext({ state, stateAttrs })

const inputId = computed(() => labelable?.id.value ?? fallbackId.value)

const rootProps = computed(() =>
  mergeProps(
    scopeIdAttrs,
    control.rootProps.value,
    { id: props.nativeButton ? inputId.value : undefined },
    labelable?.ariaProps.value ?? {},
    stateAttrs.value,
    attrs,
  ),
)

const inputProps = computed(() => ({
  ...control.inputProps.value,
  id: props.nativeButton ? undefined : inputId.value,
  name: group.name.value,
  form: group.form.value,
  value: props.value === undefined ? undefined : serializeRadioValue(props.value),
}))

defineExpose({ input: control.inputEl, element: control.rootEl })
</script>

<template>
  <Primitive :ref="control.forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
  <input :ref="control.inputRef" v-bind="inputProps" />
</template>
