<script setup lang="ts">
import { computed } from 'vue'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { useFieldRootContext, type FieldValidityFlags } from './context'

export interface FieldValidityState {
  validity: FieldValidityFlags
  errors: string[]
  error: string
  value: unknown
  initialValue: unknown
  transitionStatus: TransitionStatus
}

defineSlots<{ default: (state: FieldValidityState) => unknown }>()

const field = useFieldRootContext('Validity')
const { transitionStatus } = useTransitionStatus(() => field.state.value.valid === false, null)

const state = computed<FieldValidityState>(() => {
  const data = field.validityData.value
  return {
    validity: { ...data.state, valid: field.state.value.valid },
    errors: data.errors,
    error: data.error,
    value: data.value,
    initialValue: data.initialValue,
    transitionStatus: transitionStatus.value,
  }
})
</script>

<template>
  <slot v-bind="state" />
</template>
