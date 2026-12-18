<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils/mergeProps'
import { useId, useLabelId } from '../../utils/useId'
import {
  useFieldItemContext,
  useFieldLabelableContext,
  useFieldRootContext,
  type FieldState,
} from './context'
import { fieldStateAttrs } from './useFieldRoot'

export interface FieldLabelProps extends PrimitiveProps {
  id?: string
  /** Set to `false` when not rendering a native `<label>`; clicks then focus the control. */
  nativeLabel?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<FieldLabelProps>(), { as: 'label', nativeLabel: true })

defineSlots<{ default?: (state: FieldState) => unknown }>()

const attrs = useAttrs()
const field = useFieldRootContext('Label')
const labelable = useFieldLabelableContext()
const item = useFieldItemContext()
const state = computed<FieldState>(() => ({
  ...field.state.value,
  disabled: field.disabled.value || !!item?.disabled.value,
}))
const id = useId(() => props.id, 'base-ui-label')

if (labelable) {
  useLabelId(labelable.labelId, id)
}

const LABELABLE = new Set(['BUTTON', 'METER', 'OUTPUT', 'PROGRESS', 'SELECT', 'TEXTAREA'])

function isNativelyLabelable(el: HTMLElement) {
  if (el.tagName === 'INPUT') return (el as HTMLInputElement).type !== 'hidden'
  return LABELABLE.has(el.tagName)
}

function onMousedown(event: MouseEvent) {
  if (!event.defaultPrevented && event.detail > 1) event.preventDefault()
}

function onClick() {
  const controlId = labelable?.controlId.value
  const control = controlId ? document.getElementById(controlId) : null
  if (!control) return
  if (!props.nativeLabel || !isNativelyLabelable(control)) control.focus()
}

const rootProps = computed(() =>
  mergeProps(
    {
      id: id.value,
      for: props.nativeLabel ? labelable?.controlId.value : undefined,
      onMousedown,
      onClick,
    },
    fieldStateAttrs(state.value),
    attrs,
  ),
)
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
