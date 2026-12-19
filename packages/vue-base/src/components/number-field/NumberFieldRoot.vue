<script setup lang="ts">
import { computed, ref, shallowRef, useAttrs, watch } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import {
  createChangeDetails,
  dataAttrs,
  mergeProps,
  useControllableState,
  onHiddenInputInvalid,
  visuallyHidden,
  visuallyHiddenInputPinned,
  useFormatLocale,
  useParentScopeId,
} from '../../utils'
import { useFieldControl } from '../field'
import {
  provideNumberFieldRootContext,
  type NumberFieldChangeEventDetails,
  type NumberFieldChangeReason,
  type NumberFieldCommitEventDetails,
  type NumberFieldCommitReason,
  type NumberFieldRootState,
} from './context'
import {
  MINUS_SIGNS,
  getFormatKey,
  getNumberFormatter,
  getNumberLocaleDetails,
  parseNumber,
} from './parse'
import { toValidatedNumber } from './validate'
import { platform } from '../../internal/platform'

export interface NumberFieldRootProps extends PrimitiveProps {
  id?: string
  /** Name of the field, submitted with the form. */
  name?: string
  /** Associates the hidden input with a form outside the component. */
  form?: string
  /** Controlled value (`v-model`). `null` means empty. */
  modelValue?: number | null
  /** Initial value when uncontrolled. */
  defaultValue?: number | null
  min?: number
  max?: number
  /** Step for buttons and arrow keys. `'any'` disables native step validation. */
  step?: number | 'any'
  /** Step used while holding Alt. */
  smallStep?: number
  /** Step used while holding Shift. */
  largeStep?: number
  /** Snap to multiples of the step when incrementing or decrementing. */
  snapOnStep?: boolean
  /** Keep typed values outside `min`/`max` instead of clamping them on blur. */
  allowOutOfRange?: boolean
  /** Change the value with the mouse wheel while the input is focused and hovered. */
  allowWheelScrub?: boolean
  /** `Intl.NumberFormat` options used to display the value. */
  format?: Intl.NumberFormatOptions
  /** Locale used to format the value. Defaults to the runtime locale; `en-US` during SSR until hydration. */
  locale?: Intl.LocalesArgument
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<NumberFieldRootProps>(), {
  as: 'div',
  modelValue: undefined,
  defaultValue: null,
  min: undefined,
  max: undefined,
  step: 1,
  smallStep: 0.1,
  largeStep: 10,
  format: undefined,
  locale: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  valueChange: [value: number | null, details: NumberFieldChangeEventDetails]
  valueCommitted: [value: number | null, details: NumberFieldCommitEventDetails]
}>()

defineSlots<{ default?: (state: NumberFieldRootState) => unknown }>()

const attrs = useAttrs()
const scopeIdAttrs = useParentScopeId()
const inputEl = shallowRef<HTMLInputElement | null>(null)
const hiddenInput = shallowRef<HTMLInputElement | null>(null)
const scrubbing = ref(false)

const value = useControllableState<number | null>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next),
})

const field = useFieldControl({
  id: () => props.id,
  name: () => props.name,
  disabled: () => props.disabled,
  value: () => value.value,
  validationElement: hiddenInput,
  focusElement: inputEl,
})

const locale = useFormatLocale(() => props.locale)
// Keyed by content: inline `format`/`locale` literals get a new identity on every parent render.
const formatConfig = computed<{
  key: string
  locale: Intl.LocalesArgument
  format: Intl.NumberFormatOptions | undefined
}>((previous) => {
  const key = getFormatKey(locale.value, props.format)
  if (previous?.key === key) return previous
  return { key, locale: locale.value, format: props.format }
})
const formatter = computed(() =>
  getNumberFormatter(formatConfig.value.locale, formatConfig.value.format),
)
const localeDetails = computed(() =>
  getNumberLocaleDetails(formatConfig.value.locale, formatConfig.value.format),
)
const stepValue = computed(() => (props.step === 'any' ? 1 : props.step))
const isDisabled = computed(() => field.disabled.value)
const readOnly = computed(() => !!props.readOnly)
const required = computed(() => !!props.required)

function formatValue(next: number | null) {
  return next == null ? '' : formatter.value.format(next)
}

function parse(text: string) {
  return parseNumber(text, formatConfig.value.locale, formatConfig.value.format)
}

const inputValue = ref(formatValue(value.value))

// While the user is typing, the text stays as typed until blur even if the value is clamped.
const allowInputSync = ref(true)

watch(value, (next) => {
  if (allowInputSync.value) inputValue.value = formatValue(next)
})

function syncInputValue() {
  allowInputSync.value = true
  inputValue.value = formatValue(value.value)
}
watch(formatter, () => {
  inputValue.value = formatValue(value.value)
})

let hasPendingCommit = false

function getStepAmount(event?: { altKey?: boolean; shiftKey?: boolean }) {
  if (event?.altKey) return props.smallStep
  if (event?.shiftKey) return props.largeStep
  return stepValue.value
}

function setValue(
  next: number | null,
  reason: NumberFieldChangeReason,
  event?: Event,
  options: { direction?: 1 | -1; steps?: number } = {},
) {
  const { direction, steps } = options
  // Text entry (typing, paste, clear, blur, autofill) may stay out of range; steps always clamp.
  const isInputReason = reason.startsWith('input-') || reason === 'none'
  const keyState = event as KeyboardEvent | undefined
  const validated = toValidatedNumber(next, {
    step: direction ? getStepAmount(keyState) * direction : undefined,
    steps: direction ? (steps ?? 1) : undefined,
    min: props.min ?? Number.MIN_SAFE_INTEGER,
    max: props.max ?? Number.MAX_SAFE_INTEGER,
    base: props.snapOnStep ? (props.min ?? 0) : undefined,
    format: formatConfig.value.format,
    small: !!keyState?.altKey,
    clamp: !props.allowOutOfRange || !isInputReason,
  })
  // Text entry notifies even when the number is unchanged: the typed text differs.
  const shouldFireChange =
    !Object.is(validated, value.value) ||
    (isInputReason && (!Object.is(next, value.value) || !allowInputSync.value))
  if (!shouldFireChange) {
    if (allowInputSync.value) inputValue.value = formatValue(value.value)
    return false
  }
  const details = createChangeDetails(
    reason,
    event,
    direction ? { direction } : {},
  ) as NumberFieldChangeEventDetails
  emit('valueChange', validated, details)
  if (details.isCanceled) return false
  value.value = validated
  hasPendingCommit = true
  if (allowInputSync.value) inputValue.value = formatValue(value.value)
  field.onValueChange()
  return true
}

function incrementValue(
  direction: 1 | -1,
  reason: NumberFieldChangeReason,
  event?: Event,
  options: { steps?: number; currentValue?: number | null } = {},
) {
  const current = options.currentValue ?? value.value
  // The seed of an empty field is not a step, so it is not snapped directionally.
  if (current == null) return setValue(0, reason, event)
  return setValue(current, reason, event, { direction, steps: options.steps })
}

function commitValue(reason: NumberFieldCommitReason, event?: Event) {
  hasPendingCommit = false
  emit('valueCommitted', value.value, createChangeDetails(reason, event))
}

const allowNegative = computed(() => props.min == null || props.min < 0 || !!props.allowOutOfRange)

// iOS numeric keyboards have neither a minus nor a decimal key.
const inputMode = computed<'numeric' | 'decimal' | 'text'>(() => {
  if (!platform.ios) return 'numeric'
  return props.min != null && props.min >= 0 ? 'decimal' : 'text'
})

const allowedChars = computed(() => {
  const chars = localeDetails.value.allowedChars
  if (allowNegative.value) return chars
  const unsigned = new Set(chars)
  for (const sign of MINUS_SIGNS) unsigned.delete(sign)
  return unsigned
})

/** Focuses the input with the caret at the end; programmatic focus would otherwise put it first. */
function focusInput() {
  const input = inputEl.value
  if (!input) return
  const length = input.value.length
  input.setSelectionRange(length, length)
  input.focus()
}

function onHiddenInputChange(event: Event) {
  if (isDisabled.value || readOnly.value) return
  const next = (event.currentTarget as HTMLInputElement).valueAsNumber
  setValue(Number.isNaN(next) ? null : next, 'none', event)
}

const state = computed<NumberFieldRootState>(() => ({
  ...field.state.value,
  value: value.value,
  inputValue: inputValue.value,
  required: required.value,
  disabled: isDisabled.value,
  readOnly: readOnly.value,
  scrubbing: scrubbing.value,
}))

const stateAttrs = computed(() => ({
  ...field.stateAttrs.value,
  ...dataAttrs({
    disabled: isDisabled.value,
    readonly: readOnly.value,
    required: required.value,
    scrubbing: scrubbing.value,
  }),
}))

provideNumberFieldRootContext({
  value,
  inputValue,
  allowInputSync,
  syncInputValue,
  min: computed(() => props.min),
  max: computed(() => props.max),
  disabled: isDisabled,
  readOnly,
  required,
  scrubbing,
  allowWheelScrub: computed(() => !!props.allowWheelScrub),
  allowOutOfRange: computed(() => !!props.allowOutOfRange),
  inputMode,
  allowedChars,
  decimalSeparator: computed(() => localeDetails.value.decimal),
  state,
  stateAttrs,
  field,
  inputEl,
  focusInput,
  setValue,
  incrementValue,
  commitValue,
  hasPendingCommit: () => hasPendingCommit,
  parse,
  format: formatValue,
  formatOptions: computed(() => formatConfig.value.format),
})

const rootProps = computed(() => mergeProps(scopeIdAttrs, stateAttrs.value, attrs))

const hiddenInputProps = computed<Record<string, unknown>>(() => ({
  type: 'number',
  name: field.name.value,
  form: props.form,
  value: value.value ?? '',
  min: props.min,
  max: props.max,
  step: props.step,
  required: required.value,
  disabled: isDisabled.value,
  readonly: readOnly.value,
  'aria-hidden': 'true',
  tabindex: -1,
  style: field.name.value ? visuallyHidden : visuallyHiddenInputPinned,
  onFocus: focusInput,
  onInvalid: onHiddenInputInvalid,
  onChange: onHiddenInputChange,
}))

defineExpose({ input: hiddenInput })
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
  <input ref="hiddenInput" v-bind="hiddenInputProps" />
</template>
