<script setup lang="ts">
import { computed, onScopeDispose, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useControllableState, useId, useParentScopeId } from '../../utils'
import { useCheckboxGroupContext } from '../checkbox-group/context'
import {
  createChangeEventDetails,
  fieldStateAttrs,
  useFieldControl,
  useFieldItemContext,
  useFieldLabelable,
  type FieldControlChangeEventDetails,
  type FieldState,
} from '../field'
import { provideCheckboxRootContext, type CheckboxRootState } from './context'
import { useCheckableControl } from './useCheckableControl'

export interface CheckboxRootProps extends PrimitiveProps {
  /** Id of the hidden input, which `Field.Label` points at. With `nativeButton`, the root's id. */
  id?: string
  /** Name submitted with the form. `Field.Root` / `CheckboxGroup` field names take precedence. */
  name?: string
  /** Whether the checkbox is checked (controlled). Use with `v-model:checked`. */
  checked?: boolean
  /** Whether the checkbox is initially checked (uncontrolled). */
  defaultChecked?: boolean
  /** Whether the checkbox is in a mixed state: neither checked nor unchecked. */
  indeterminate?: boolean
  /**
   * Value submitted when checked (the native `"on"` when omitted). Identifies the checkbox inside a
   * `CheckboxGroup`, falling back to `name`.
   */
  value?: string
  /** Value submitted when unchecked. Without it an unchecked checkbox submits nothing. */
  uncheckedValue?: string
  /** Makes this the parent checkbox of a `CheckboxGroup` that checks/unchecks all `allValues`. */
  parent?: boolean
  /** Id of the `<form>` the hidden input belongs to. */
  form?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** Set to `true` when rendering a native `<button>` via `as`/`asChild`. */
  nativeButton?: boolean
}

export type CheckboxRootChangeEventReason = 'none'
export type CheckboxRootChangeEventDetails = FieldControlChangeEventDetails

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CheckboxRootProps>(), {
  as: 'span',
  checked: undefined,
  defaultChecked: false,
  nativeButton: false,
})

const emit = defineEmits<{
  'update:checked': [checked: boolean]
  checkedChange: [checked: boolean, details: CheckboxRootChangeEventDetails]
}>()

defineSlots<{ default?: (state: CheckboxRootState) => unknown }>()

const attrs = useAttrs()
const scopeIdAttrs = useParentScopeId()
const group = useCheckboxGroupContext()
const fieldItem = useFieldItemContext()

const ownChecked = useControllableState({
  prop: () => props.checked,
  defaultProp: props.defaultChecked,
  onChange: (v) => emit('update:checked', v),
})

const groupValue = computed(() => group?.value.value ?? [])
const allValues = computed(() => group?.allValues.value ?? [])
const parentChecked = computed(
  () => allValues.value.length > 0 && allValues.value.every((v) => groupValue.value.includes(v)),
)
const itemValue = computed(() => props.value ?? props.name)
const isParent = computed(() => !!group && props.parent)
const isGroupItem = computed(() => !!group && !props.parent && itemValue.value !== undefined)

const isChecked = computed(() => {
  if (isParent.value) return parentChecked.value
  if (isGroupItem.value) return groupValue.value.includes(itemValue.value!)
  return ownChecked.value
})

const indeterminate = computed(() => {
  if (props.indeterminate) return true
  if (!isParent.value) return false
  return !parentChecked.value && allValues.value.some((v) => groupValue.value.includes(v))
})

// Only standalone checkboxes register a field value; items of a group are labelled by their own
// `Field.Item` when present.
const field = group
  ? null
  : useFieldControl({
      id: () => props.id,
      name: () => props.name,
      disabled: () => props.disabled,
      value: () => ownChecked.value,
      validationElement: () => control.inputEl.value,
      focusElement: () => control.rootEl.value,
    })
const labelable = field ?? (fieldItem ? useFieldLabelable({ id: () => props.id }) : null)
const fallbackId = useId(() => props.id, 'base-ui-checkbox')
const inputId = computed(() => labelable?.id.value ?? fallbackId.value)
const rootId = useId(undefined, 'base-ui-checkbox-root')

const disabled = computed(() => {
  if (field) return field.disabled.value
  return !!props.disabled || !!group?.disabled.value || !!fieldItem?.disabled.value
})

if (group && !props.parent) {
  onScopeDispose(
    group.registerChild({
      value: () => itemValue.value ?? '',
      id: () => rootId.value,
      disabled: () => disabled.value,
    }),
  )
}

const fieldState = computed<FieldState>(() => ({
  ...(field?.state.value ??
    group?.fieldState.value ?? {
      touched: false,
      dirty: false,
      valid: null,
      filled: false,
      focused: false,
    }),
  disabled: disabled.value,
}))

const name = computed(() => {
  if (isParent.value) return undefined
  return field ? field.name.value : (props.name ?? group?.name.value)
})

function onToggle(event: Event) {
  const next = !isChecked.value
  const details = createChangeEventDetails(event)
  emit('checkedChange', next, details)
  if (details.isCanceled) return
  if (isParent.value) {
    group!.toggleParent(event, details)
  } else if (isGroupItem.value) {
    group!.setItemChecked(itemValue.value!, next, event, details)
  } else {
    ownChecked.value = next
    field?.onValueChange()
  }
}

const control = useCheckableControl({
  role: 'checkbox',
  checked: () => isChecked.value,
  indeterminate: () => indeterminate.value,
  disabled: () => disabled.value,
  readOnly: () => props.readOnly,
  required: () => props.required,
  nativeButton: () => props.nativeButton,
  onToggle,
  onFocus: () => (field ?? group)?.onFocus(),
  onBlur: () => (field ?? group)?.onBlur(),
})

const state = computed<CheckboxRootState>(() => ({
  ...fieldState.value,
  checked: isChecked.value,
  indeterminate: indeterminate.value,
  readOnly: props.readOnly,
  required: props.required,
}))

const stateAttrs = computed(() => ({
  ...fieldStateAttrs(fieldState.value),
  ...dataAttrs({
    checked: isChecked.value && !indeterminate.value,
    unchecked: !isChecked.value && !indeterminate.value,
    indeterminate: indeterminate.value,
    readonly: props.readOnly,
    required: props.required,
  }),
}))

provideCheckboxRootContext({ state, stateAttrs })

defineExpose({ input: control.inputEl, element: control.rootEl })

const rootProps = computed(() =>
  mergeProps(
    scopeIdAttrs,
    control.rootProps.value,
    {
      id: props.nativeButton ? inputId.value : rootId.value,
      'data-parent': isParent.value ? '' : undefined,
      'aria-labelledby': labelable?.labelId.value,
      'aria-describedby': labelable?.describedBy.value,
      'aria-invalid': field?.invalid.value ? 'true' : undefined,
      'aria-controls': isParent.value ? group!.childIds.value.join(' ') || undefined : undefined,
    },
    stateAttrs.value,
    attrs,
  ),
)

const inputProps = computed(() => ({
  ...control.inputProps.value,
  id: props.nativeButton ? undefined : inputId.value,
  name: name.value,
  value: props.value,
  form: props.form,
}))
</script>

<template>
  <Primitive :ref="control.forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
  <input
    v-if="!isChecked && !group && uncheckedValue !== undefined && name"
    type="hidden"
    :name="name"
    :value="uncheckedValue"
    :form="form"
    :disabled="disabled || undefined"
  />
  <input :ref="control.inputRef" v-bind="inputProps" />
</template>
