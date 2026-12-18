<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { createChangeDetails, useControllableState } from '../../utils'
import { useFieldContext } from '../field/context'
import { useFieldsetContext } from '../fieldset/context'
import {
  providePasswordFieldRootContext,
  type PasswordFieldRootChangeEventDetails,
  type PasswordFieldRootChangeEventReason,
  type PasswordFieldRootState,
} from './context'

export interface PasswordFieldRootProps {
  /** The id of the input element. */
  id?: string
  /** Whether the password is currently revealed as plain text (controlled, `v-model:revealed`). */
  revealed?: boolean
  /** Whether the password is initially revealed as plain text (uncontrolled). */
  defaultRevealed?: boolean
  /** Whether the component should ignore user interaction. Applies to the input and the toggle. */
  disabled?: boolean
}

const props = withDefaults(defineProps<PasswordFieldRootProps>(), {
  id: undefined,
  revealed: undefined,
  defaultRevealed: false,
  disabled: false,
})

const emit = defineEmits<{
  'update:revealed': [revealed: boolean]
  revealedChange: [revealed: boolean, details: PasswordFieldRootChangeEventDetails]
}>()

defineSlots<{ default?: (state: PasswordFieldRootState) => unknown }>()

const field = useFieldContext()
const fieldset = useFieldsetContext()

const revealed = useControllableState({
  prop: () => props.revealed,
  defaultProp: props.defaultRevealed,
  onChange: (value) => emit('update:revealed', value),
})
const initialRevealed = revealed.value

const disabled = computed(
  () => !!fieldset?.disabled.value || !!field?.disabled.value || props.disabled,
)

const state = computed<PasswordFieldRootState>(() => ({
  touched: false,
  dirty: false,
  valid: null,
  filled: false,
  focused: false,
  ...field?.state.value,
  disabled: disabled.value,
  revealed: revealed.value,
}))

function requestRevealed(
  reason: PasswordFieldRootChangeEventReason,
  event: Event,
  trigger?: Element,
) {
  const isControlled = props.revealed !== undefined
  const current = revealed.value
  let next = !current
  if (reason === 'form-submit') next = false
  else if (reason === 'form-reset') next = initialRevealed

  // A controlled parent may not have applied an earlier change yet, so submit and reset are always reported.
  if (next === current && !(isControlled && reason !== 'none')) return

  const details = createChangeDetails(reason, event, undefined, trigger)
  emit('revealedChange', next, details)
  if (details.isCanceled) return
  revealed.value = next
}

const renderedInputId = ref<string | undefined>()
const inputEl = shallowRef<HTMLInputElement | null>(null)

providePasswordFieldRootContext({
  state,
  requestRevealed,
  inputId: computed(() => renderedInputId.value ?? props.id),
  rootId: () => props.id,
  renderedInputId,
  inputEl,
})
</script>

<template>
  <slot v-bind="state" />
</template>
