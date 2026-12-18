import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, type Ref } from 'vue'
import { useTimeout } from '../../utils/useTimeout'
import { useFieldsetContext } from '../fieldset/context'
import { useFormContext } from '../form/context'
import type {
  FieldControlRegistration,
  FieldLabelableContext,
  FieldRootContext,
  FieldState,
  FieldValidate,
  FieldValidateResult,
  FieldValidationMode,
  FieldValidityData,
  FieldValidityKey,
  FieldValidityFlags,
} from './context'

const NATIVE_VALIDITY_KEYS = [
  'badInput',
  'customError',
  'patternMismatch',
  'rangeOverflow',
  'rangeUnderflow',
  'stepMismatch',
  'tooLong',
  'tooShort',
  'typeMismatch',
  'valueMissing',
] as const satisfies readonly Exclude<FieldValidityKey, 'valid'>[]

export const DEFAULT_VALIDITY_STATE: FieldValidityFlags = {
  badInput: false,
  customError: false,
  patternMismatch: false,
  rangeOverflow: false,
  rangeUnderflow: false,
  stepMismatch: false,
  tooLong: false,
  tooShort: false,
  typeMismatch: false,
  valid: null,
  valueMissing: false,
}

type ValidatableElement = HTMLElement & {
  validity: ValidityState
  validationMessage: string
  setCustomValidity: (message: string) => void
}

function asValidatable(el: HTMLElement | null | undefined): ValidatableElement | null {
  return el && 'validity' in el && 'setCustomValidity' in el ? (el as ValidatableElement) : null
}

function readValidity(el: ValidatableElement | null): FieldValidityFlags {
  if (!el) return { ...DEFAULT_VALIDITY_STATE, valid: true }
  const state = { ...DEFAULT_VALIDITY_STATE, valid: el.validity.valid }
  for (const key of NATIVE_VALIDITY_KEYS) state[key] = el.validity[key]
  return state
}

function toErrors(result: FieldValidateResult): string[] {
  if (Array.isArray(result)) return result.filter(Boolean)
  return result ? [result] : []
}

function isPromise<T>(value: unknown): value is Promise<T> {
  return !!value && typeof (value as Promise<T>).then === 'function'
}

export function isFieldValueEqual(a: unknown, b: unknown) {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => Object.is(item, b[i]))
  }
  return Object.is(a, b)
}

export function isFieldValueFilled(value: unknown) {
  if (value == null || value === '' || value === false) return false
  return !(Array.isArray(value) && value.length === 0)
}

export function fieldStateAttrs(state: FieldState): Record<string, string | undefined> {
  const attr = (value: boolean) => (value ? '' : undefined)
  return {
    'data-disabled': attr(state.disabled),
    'data-valid': attr(state.valid === true),
    'data-invalid': attr(state.valid === false),
    'data-dirty': attr(state.dirty),
    'data-touched': attr(state.touched),
    'data-filled': attr(state.filled),
    'data-focused': attr(state.focused),
  }
}

export function createFieldLabelable(): FieldLabelableContext {
  const messageIds = ref<string[]>([])
  return {
    controlId: ref<string>(),
    labelId: ref<string>(),
    messageIds,
    addMessageId: (id) => {
      messageIds.value = [...messageIds.value.filter((item) => item !== id), id]
      return () => {
        messageIds.value = messageIds.value.filter((item) => item !== id)
      }
    },
  }
}

export interface CreateFieldRootOptions {
  name: () => string | undefined
  disabled: () => boolean
  invalid: () => boolean | undefined
  dirty: () => boolean | undefined
  touched: () => boolean | undefined
  validate: () => FieldValidate | undefined
  validationMode: () => FieldValidationMode | undefined
  validationDebounceTime: () => number | undefined
}

/** State and validation of a `Field.Root`, mirroring Base UI's `useFieldValidation`. */
export function createFieldRoot(options: CreateFieldRootOptions): FieldRootContext {
  const form = useFormContext()
  const fieldset = useFieldsetContext()
  const timeout = useTimeout()

  const control = shallowRef<FieldControlRegistration | null>(null)
  const initialValue = shallowRef<unknown>(undefined)
  const validityData = ref({
    state: { ...DEFAULT_VALIDITY_STATE },
    error: '',
    errors: [],
    value: undefined,
    initialValue: undefined,
  }) as Ref<FieldValidityData>
  const focused = ref(false)
  const touchedState = ref(false)

  const name = computed(() => options.name() ?? control.value?.name?.())
  const disabled = computed(() => !!fieldset?.disabled.value || options.disabled())
  const validationMode = computed(
    () => options.validationMode() ?? form?.validationMode.value ?? 'onSubmit',
  )
  const validationDebounceTime = computed(() => options.validationDebounceTime() ?? 0)
  const formError = computed(() => {
    const key = name.value
    return key && form ? form.errors.value[key] : undefined
  })
  const externallyInvalid = computed(
    () => !!options.invalid() || (formError.value !== undefined && formError.value !== null),
  )
  // Like `:disabled` controls, a disabled field drops out of computed (native/`validate`) validity.
  const invalid = computed(
    () => externallyInvalid.value || (!disabled.value && validityData.value.state.valid === false),
  )
  const value = computed(() => control.value?.getValue())
  const dirty = computed(
    () =>
      options.dirty() ?? (!!control.value && !isFieldValueEqual(value.value, initialValue.value)),
  )

  const state = computed<FieldState>(() => ({
    disabled: disabled.value,
    touched: options.touched() ?? touchedState.value,
    dirty: dirty.value,
    valid: invalid.value ? false : disabled.value ? null : validityData.value.state.valid,
    filled: isFieldValueFilled(value.value),
    focused: focused.value,
  }))

  let validationToken = 0

  function commit(state: FieldValidityFlags, errors: string[], currentValue: unknown) {
    validityData.value = {
      state,
      error: errors[0] ?? '',
      errors,
      value: currentValue,
      initialValue: initialValue.value,
    }
  }

  function validate(): void | Promise<void> {
    timeout.clear()
    const token = ++validationToken
    const el = asValidatable(control.value?.validationElement())
    const currentValue = control.value?.getValue()
    el?.setCustomValidity('')
    const nativeState = readValidity(el)

    if (nativeState.valid === false) {
      commit(nativeState, el?.validationMessage ? [el.validationMessage] : [], currentValue)
      return
    }

    const apply = (result: FieldValidateResult) => {
      const errors = toErrors(result)
      if (errors.length) {
        el?.setCustomValidity(errors.join('\n'))
        commit({ ...nativeState, customError: true, valid: false }, errors, currentValue)
      } else {
        commit(nativeState, [], currentValue)
      }
    }

    const validateFn = options.validate()
    if (!validateFn) return apply(null)
    const result = validateFn(currentValue, form?.getValues() ?? {})
    if (isPromise<FieldValidateResult>(result)) {
      // While pending, validity is unknown so it goes neutral (does not block a submit), except a
      // previous custom error outside `onSubmit` mode, which stays until the result arrives.
      if (validationMode.value === 'onSubmit' || !validityData.value.state.customError) {
        commit({ ...nativeState, valid: null }, [], currentValue)
      }
      return result.then((resolved) => {
        if (token === validationToken) apply(resolved)
      })
    }
    apply(result)
  }

  // Outside of change validation, an edit only clears a resolved `valueMissing` error early;
  // other errors wait for the next blur or submit.
  function revalidate() {
    if (validityData.value.state.valid !== false) return
    const el = asValidatable(control.value?.validationElement())
    if (el && el.validity.valueMissing) return
    el?.setCustomValidity('')
    commit({ ...DEFAULT_VALIDITY_STATE, valid: true }, [], control.value?.getValue())
  }

  function handleValueChange() {
    form?.clearErrors(name.value)
    const onChange =
      validationMode.value === 'onChange' ||
      (validationMode.value === 'onSubmit' && !!form?.submitAttempted.value)
    if (!onChange) {
      nextTick(revalidate)
      return
    }
    const delay = validationMode.value === 'onChange' ? validationDebounceTime.value : 0
    if (delay > 0) timeout.start(delay, validate)
    else nextTick(validate)
  }

  function handleBlur() {
    touchedState.value = true
    focused.value = false
    if (validationMode.value === 'onBlur') validate()
  }

  function registerControl(registration: FieldControlRegistration) {
    control.value = registration
    initialValue.value = registration.getValue()
    return () => {
      if (control.value === registration) control.value = null
    }
  }

  if (form) {
    let unregister: (() => void) | undefined
    onMounted(() => {
      unregister = form.register({
        name: () => name.value,
        getValue: () => value.value,
        validate,
        invalid: () => invalid.value,
        focus: () => {
          const el = control.value?.focusElement()
          el?.focus()
          if (el instanceof HTMLInputElement) el.select()
        },
        element: () => control.value?.focusElement() ?? control.value?.validationElement(),
      })
    })
    onBeforeUnmount(() => unregister?.())
  }

  return {
    name,
    disabled,
    invalid,
    state,
    validityData,
    formError,
    validationMode,
    validationDebounceTime,
    control,
    registerControl,
    setFocused: (value) => (focused.value = value),
    setTouched: (value) => (touchedState.value = value),
    validate,
    handleValueChange,
    handleBlur,
  }
}
