<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils/mergeProps'
import {
  provideFieldLabelableContext,
  provideFieldRootContext,
  type FieldRootActions,
  type FieldState,
  type FieldValidate,
  type FieldValidationMode,
} from './context'
import { createFieldLabelable, createFieldRoot, fieldStateAttrs } from './useFieldRoot'

export interface FieldRootProps extends PrimitiveProps {
  /** Identifies the field on form submit. Overrides `name` on the control. */
  name?: string
  /** Ignores user interaction. Overrides `disabled` on the control. */
  disabled?: boolean
  /** Sets the invalid state externally. */
  invalid?: boolean
  /** Sets the dirty state externally. */
  dirty?: boolean
  /** Sets the touched state externally. */
  touched?: boolean
  /** Custom validation returning an error string or array of strings (sync or async). */
  validate?: FieldValidate
  /** When validation runs. Defaults to the `Form` mode, then `'onSubmit'`. */
  validationMode?: FieldValidationMode
  /** Debounce in ms for `validate` calls when `validationMode="onChange"`. */
  validationDebounceTime?: number
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FieldRootProps>(), {
  as: 'div',
  invalid: undefined,
  dirty: undefined,
  touched: undefined,
})

defineSlots<{ default?: (state: FieldState) => unknown }>()

const attrs = useAttrs()

const field = createFieldRoot({
  name: () => props.name,
  disabled: () => props.disabled,
  invalid: () => props.invalid,
  dirty: () => props.dirty,
  touched: () => props.touched,
  validate: () => props.validate,
  validationMode: () => props.validationMode,
  validationDebounceTime: () => props.validationDebounceTime,
})
provideFieldRootContext(field)
provideFieldLabelableContext(createFieldLabelable())

defineExpose<FieldRootActions>({ validate: field.validate })

const rootProps = computed(() => mergeProps(fieldStateAttrs(field.state.value), attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="field.state.value" />
  </Primitive>
</template>
