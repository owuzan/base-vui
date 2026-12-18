<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useControllableState, useParentScopeId } from '../../utils'
import { useCheckableControl } from '../checkbox/useCheckableControl'
import {
  createChangeEventDetails,
  useFieldControl,
  type FieldControlChangeEventDetails,
} from '../field'
import { provideSwitchRootContext, type SwitchRootState } from './context'

export interface SwitchRootProps extends PrimitiveProps {
  /** Id of the hidden input, which `Field.Label` points at. With `nativeButton`, the root's id. */
  id?: string
  /** Name submitted with the form. The `Field.Root` name takes precedence. */
  name?: string
  /** Whether the switch is on (controlled). Use with `v-model:checked`. */
  checked?: boolean
  /** Whether the switch is initially on (uncontrolled). */
  defaultChecked?: boolean
  /** Value submitted when on. Defaults to `"on"`. */
  value?: string
  /** Value submitted when off. Without it an unchecked switch submits nothing. */
  uncheckedValue?: string
  /** Id of the `<form>` the hidden input belongs to. */
  form?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** Set to `true` when rendering a native `<button>` via `as`/`asChild`. */
  nativeButton?: boolean
}

export type SwitchRootChangeEventReason = 'none'
export type SwitchRootChangeEventDetails = FieldControlChangeEventDetails

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<SwitchRootProps>(), {
  as: 'span',
  checked: undefined,
  defaultChecked: false,
  nativeButton: false,
})

const emit = defineEmits<{
  'update:checked': [checked: boolean]
  checkedChange: [checked: boolean, details: SwitchRootChangeEventDetails]
}>()

defineSlots<{ default?: (state: SwitchRootState) => unknown }>()

const attrs = useAttrs()
const scopeIdAttrs = useParentScopeId()

const checked = useControllableState({
  prop: () => props.checked,
  defaultProp: props.defaultChecked,
  onChange: (v) => emit('update:checked', v),
})

const field = useFieldControl({
  id: () => props.id,
  name: () => props.name,
  disabled: () => props.disabled,
  value: () => checked.value,
  validationElement: () => control.inputEl.value,
  focusElement: () => control.rootEl.value,
})

function onToggle(event: Event) {
  const next = !checked.value
  const details = createChangeEventDetails(event)
  emit('checkedChange', next, details)
  if (details.isCanceled) return
  checked.value = next
  field.onValueChange()
}

const control = useCheckableControl({
  role: 'switch',
  checked: () => checked.value,
  disabled: () => field.disabled.value,
  readOnly: () => props.readOnly,
  required: () => props.required,
  nativeButton: () => props.nativeButton,
  onToggle,
  onFocus: field.onFocus,
  onBlur: field.onBlur,
})

const state = computed<SwitchRootState>(() => ({
  ...field.state.value,
  checked: checked.value,
  readOnly: props.readOnly,
  required: props.required,
}))

const stateAttrs = computed(() => ({
  ...field.stateAttrs.value,
  ...dataAttrs({
    checked: checked.value,
    unchecked: !checked.value,
    readonly: props.readOnly,
    required: props.required,
  }),
}))

provideSwitchRootContext({ state, stateAttrs })

defineExpose({ input: control.inputEl, element: control.rootEl })

const rootProps = computed(() => {
  const { id, ...aria } = field.controlProps.value
  return mergeProps(
    scopeIdAttrs,
    control.rootProps.value,
    { id: props.nativeButton ? id : undefined },
    aria,
    stateAttrs.value,
    attrs,
  )
})

const inputProps = computed(() => ({
  ...control.inputProps.value,
  id: props.nativeButton ? undefined : field.id.value,
  name: field.name.value,
  value: props.value,
  form: props.form,
}))
</script>

<template>
  <Primitive :ref="control.forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
  <input
    v-if="!checked && uncheckedValue !== undefined && field.name.value"
    type="hidden"
    :name="field.name.value"
    :value="uncheckedValue"
    :form="form"
    :disabled="field.disabled.value || undefined"
  />
  <input :ref="control.inputRef" v-bind="inputProps" />
</template>
