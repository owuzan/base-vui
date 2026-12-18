<script setup lang="ts">
import { computed, onScopeDispose, shallowRef, useAttrs, watch } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { mergeProps } from '../../utils/mergeProps'
import { useId } from '../../utils/useId'
import {
  useFieldLabelableContext,
  useFieldRootContext,
  type FieldState,
  type FieldValidityKey,
} from './context'
import { fieldStateAttrs } from './useFieldRoot'

export interface FieldErrorProps extends PrimitiveProps {
  id?: string
  /** `ValidityState` key that shows the error, or `true` to always show it. */
  match?: boolean | FieldValidityKey
}

export interface FieldErrorState extends FieldState {
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FieldErrorProps>(), { as: 'div', match: undefined })

defineSlots<{ default?: (state: FieldErrorState & { errors: string[] }) => unknown }>()

const attrs = useAttrs()
const field = useFieldRootContext('Error')
const labelable = useFieldLabelableContext()
const id = useId(() => props.id, 'base-ui-error')
const { forwardRef, element } = useForwardElement()

const formErrors = computed(() => {
  const error = field.formError.value
  if (error == null) return []
  return (Array.isArray(error) ? error : [error]).filter(Boolean)
})

const open = computed(() => {
  if (props.match === true) return true
  if (field.disabled.value) return false
  if (props.match) return !!field.validityData.value.state[props.match]
  return field.invalid.value
})

const { mounted, transitionStatus, transitionAttrs } = useTransitionStatus(open, element)

let remove: (() => void) | undefined
watch(
  [mounted, id],
  ([isMounted, value]) => {
    remove?.()
    remove = isMounted ? labelable?.addMessageId(value) : undefined
  },
  { immediate: true },
)
onScopeDispose(() => remove?.())

const currentErrors = computed(() =>
  formErrors.value.length && typeof props.match !== 'string'
    ? formErrors.value
    : field.validityData.value.errors,
)
// While the exit transition runs, keep showing the message that was last visible.
const lastErrors = shallowRef<string[]>(open.value ? currentErrors.value : [])
watch([open, currentErrors], ([isOpen, value]) => {
  if (isOpen) lastErrors.value = value
})
const errors = computed(() => (open.value ? currentErrors.value : lastErrors.value))
const state = computed<FieldErrorState>(() => ({
  ...field.state.value,
  transitionStatus: transitionStatus.value,
}))

const rootProps = computed(() =>
  mergeProps({ id: id.value }, fieldStateAttrs(field.state.value), transitionAttrs.value, attrs),
)
</script>

<template>
  <Primitive v-if="mounted" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="{ ...state, errors }">
      <ul v-if="errors.length > 1">
        <li v-for="error in errors" :key="error">{{ error }}</li>
      </ul>
      <template v-else>{{ errors[0] }}</template>
    </slot>
  </Primitive>
</template>
