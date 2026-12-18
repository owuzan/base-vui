<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, useAttrs, watch } from 'vue'
import { Primitive, type PrimitiveProps, useForwardElement } from '../../internal/primitive'
import {
  clamp,
  contains,
  createChangeDetails,
  dataAttrs,
  getActiveElement,
  mergeProps,
  useControllableState,
  visuallyHiddenInput,
  useParentScopeId,
} from '../../utils'
import { useFieldControl } from '../field'
import {
  OTPFieldCollection,
  provideOTPFieldRootContext,
  type OTPFieldChangeEventDetails,
  type OTPFieldChangeReason,
  type OTPFieldCompleteEventDetails,
  type OTPFieldInvalidEventDetails,
  type OTPFieldInvalidReason,
  type OTPFieldRootState,
  type OTPFieldValidationType,
} from './context'
import { getOTPValidationConfig, normalizeOTPValue, normalizeOTPValueWithDetails } from './otp'

export interface OTPFieldRootProps extends PrimitiveProps {
  /** Id of the first input; later inputs get `{id}-2`, `{id}-3`, ... */
  id?: string
  /** Name submitted with the form. The `Field.Root` name takes precedence. */
  name?: string
  /** The code (controlled). Use with `v-model`. */
  modelValue?: string
  /** The initial code (uncontrolled). */
  defaultValue?: string
  /** Number of characters in the code. */
  length: number
  /** Applied to the first slot and the hidden validation input. */
  autoComplete?: string
  /** Submits the owning form once every slot is filled. */
  autoSubmit?: boolean
  /** Id of the `<form>` the inputs belong to. */
  form?: string
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search'
  /** Renders the inputs as `type="password"`. */
  mask?: boolean
  /** Runs after whitespace and `validationType` filtering, for every value including defaults. */
  normalizeValue?: (value: string) => string
  validationType?: OTPFieldValidationType
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<OTPFieldRootProps>(), {
  as: 'div',
  id: undefined,
  modelValue: undefined,
  defaultValue: '',
  autoComplete: 'one-time-code',
  form: undefined,
  inputMode: undefined,
  normalizeValue: undefined,
  validationType: 'numeric',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  valueChange: [value: string, details: OTPFieldChangeEventDetails]
  valueComplete: [value: string, details: OTPFieldCompleteEventDetails]
  valueInvalid: [value: string, details: OTPFieldInvalidEventDetails]
}>()

defineSlots<{ default?: (state: OTPFieldRootState) => unknown }>()

const attrs = useAttrs()
const scopeIdAttrs = useParentScopeId()
const { forwardRef, element: rootEl } = useForwardElement()
const collection = OTPFieldCollection.provideCollection()
const hiddenInput = shallowRef<HTMLInputElement | null>(null)

const rawValue = useControllableState({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (v) => emit('update:modelValue', v),
})

const length = computed(() => props.length)
const hasValidLength = computed(() => Number.isInteger(props.length) && props.length > 0)
const value = computed(() =>
  normalizeOTPValue(rawValue.value, props.length, props.validationType, props.normalizeValue),
)
const complete = computed(() => hasValidLength.value && value.value.length === props.length)
const validationConfig = computed(() => getOTPValidationConfig(props.validationType))

const field = useFieldControl({
  id: () => props.id,
  name: () => props.name,
  disabled: () => props.disabled,
  value: () => value.value,
  validationElement: hiddenInput,
  focusElement: () => collection.elements.value[0] ?? null,
})

const focused = ref(false)
const focusedIndex = ref(Math.min(value.value.length, props.length - 1))
const activeIndex = computed(() =>
  focused.value
    ? Math.min(focusedIndex.value, Math.max(props.length - 1, 0))
    : Math.min(value.value.length, props.length - 1),
)

const ariaLabelledBy = computed(
  () => (attrs['aria-labelledby'] as string | undefined) ?? field.labelId.value,
)
const ariaDescribedBy = computed(() => {
  const ids = [attrs['aria-describedby'], field.describedBy.value].join(' ').match(/\S+/g)
  return ids ? Array.from(new Set(ids)).join(' ') : undefined
})

function focusInput(index: number) {
  const elements = collection.elements.value
  const target = elements[clamp(index, 0, Math.max(elements.length - 1, 0))] as
    HTMLInputElement | undefined
  target?.focus()
  target?.select?.()
}

function submitForm() {
  let form = hiddenInput.value?.form ?? (collection.elements.value[0] as HTMLInputElement)?.form
  if (props.form) {
    const associated = rootEl.value?.ownerDocument.getElementById(props.form)
    if (associated?.tagName === 'FORM') form = associated as HTMLFormElement
  }
  form?.requestSubmit?.()
}

function completeValue(completed: string, details: OTPFieldCompleteEventDetails) {
  emit('valueComplete', completed, details)
  if (props.autoSubmit) submitForm()
}

function setValue(next: string, reason: OTPFieldChangeReason, event: Event, focusIndex?: number) {
  const normalized = normalizeOTPValue(
    next,
    props.length,
    props.validationType,
    props.normalizeValue,
  )
  const canComplete = reason === 'input-change' || reason === 'input-paste'
  const completeDetails: OTPFieldCompleteEventDetails | null =
    canComplete &&
    normalized.length === props.length &&
    (value.value.length !== props.length || reason === 'input-paste')
      ? { reason, event }
      : null

  if (normalized === value.value) {
    if (completeDetails) completeValue(normalized, completeDetails)
    return null
  }
  const details = createChangeDetails(reason, event)
  emit('valueChange', normalized, details)
  if (details.isCanceled) return null
  rawValue.value = normalized
  field.onValueChange()
  void nextTick(() => {
    if (value.value !== normalized) return
    if (focusIndex != null) focusInput(focusIndex)
    if (completeDetails) completeValue(normalized, completeDetails)
  })
  return normalized
}

function normalizeInput(raw: string, reason: OTPFieldInvalidReason, event: Event) {
  const [normalized, rejected] = normalizeOTPValueWithDetails(
    raw,
    props.length,
    props.validationType,
    props.normalizeValue,
  )
  if (rejected) emit('valueInvalid', raw, { reason, event })
  return normalized
}

function handleInputFocus(index: number, event: FocusEvent) {
  focused.value = true
  field.onFocus()
  if (index > value.value.length) {
    focusInput(Math.min(value.value.length, props.length - 1))
    return
  }
  focusedIndex.value = index
  ;(event.currentTarget as HTMLInputElement).select()
}

function handleInputBlur(event: FocusEvent) {
  if (contains(rootEl.value, event.relatedTarget as Node | null)) return
  focused.value = false
  field.onBlur()
}

// When the value shrinks externally, move focus off slots past the first empty one.
watch(value, (next) => {
  const active = getActiveElement(rootEl.value?.ownerDocument)
  const index = collection.elements.value.indexOf(active as HTMLElement)
  if (index > next.length) {
    focusInput(next.length)
    focusedIndex.value = next.length
  }
})

function onHiddenInputChange(event: Event) {
  if (field.disabled.value || props.readOnly) return
  const committed = setValue(
    normalizeInput((event.currentTarget as HTMLInputElement).value, 'input-change', event),
    'input-change',
    event,
  )
  if (committed) void nextTick(() => focusInput(committed.length - 1))
}

const state = computed<OTPFieldRootState>(() => ({
  ...field.state.value,
  filled: value.value !== '',
  focused: focused.value,
  value: value.value,
  length: props.length,
  complete: complete.value,
  readOnly: !!props.readOnly,
  required: !!props.required,
}))

const stateAttrs = computed(() => ({
  ...field.stateAttrs.value,
  ...dataAttrs({
    readonly: props.readOnly,
    required: props.required,
    complete: complete.value,
    filled: value.value !== '',
    focused: focused.value,
  }),
}))

provideOTPFieldRootContext({
  value,
  length,
  id: field.id,
  form: computed(() => props.form),
  mask: computed(() => !!props.mask),
  inputMode: computed(() => props.inputMode ?? validationConfig.value?.inputMode),
  autoComplete: computed(() => props.autoComplete),
  pattern: computed(() => validationConfig.value?.slotPattern),
  disabled: field.disabled,
  readOnly: computed(() => !!props.readOnly),
  required: computed(() => !!props.required),
  invalid: field.invalid,
  activeIndex,
  inputAriaLabelledBy: computed(() =>
    attrs['aria-labelledby'] == null ? ariaLabelledBy.value : undefined,
  ),
  state,
  stateAttrs,
  validationType: computed(() => props.validationType),
  normalizeValue: computed(() => props.normalizeValue),
  focusInput,
  normalizeInput,
  setValue,
  handleInputFocus,
  handleInputBlur,
})

const rootProps = computed(() =>
  mergeProps(scopeIdAttrs, { role: 'group' }, stateAttrs.value, attrs, {
    'aria-labelledby': ariaLabelledBy.value,
    'aria-describedby': ariaDescribedBy.value,
  }),
)

const hiddenInputProps = computed<Record<string, unknown>>(() => {
  const name = field.name.value
  return {
    type: 'text',
    id: name == null ? `${field.id.value}-hidden-input` : undefined,
    name,
    form: props.form,
    value: value.value,
    autocomplete: props.autoComplete,
    inputmode: props.inputMode ?? validationConfig.value?.inputMode,
    minlength: props.length,
    maxlength: props.length,
    pattern: validationConfig.value?.rootPattern(props.length),
    disabled: field.disabled.value,
    readonly: !!props.readOnly,
    required: !!props.required,
    'aria-hidden': 'true',
    tabindex: -1,
    style: visuallyHiddenInput,
    onFocus: () => focusInput(0),
    onChange: onHiddenInputChange,
  }
})

defineExpose({ input: hiddenInput })
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
  <input v-if="hasValidLength" ref="hiddenInput" v-bind="hiddenInputProps" />
</template>
