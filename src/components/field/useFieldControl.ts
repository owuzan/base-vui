import {
  computed,
  onScopeDispose,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
} from 'vue'
import { unrefElement, type MaybeElementRef } from '../../utils/dom'
import { useId } from '../../utils/useId'
import {
  useFieldContext,
  useFieldItemContext,
  useFieldLabelableContext,
  type FieldRootContext,
  type FieldState,
} from './context'
import { fieldStateAttrs } from './useFieldRoot'

export interface UseFieldLabelableOptions {
  /** Explicit control id. Defaults to a generated id. */
  id?: MaybeRefOrGetter<string | undefined>
}

export interface FieldLabelableApi {
  /** Id to put on the control; `Field.Label` points `for` at it. */
  id: ComputedRef<string>
  labelId: ComputedRef<string | undefined>
  /** Space separated ids of the rendered `Field.Description` and `Field.Error` parts. */
  describedBy: ComputedRef<string | undefined>
  /** `aria-labelledby` and `aria-describedby` to spread on the control. */
  ariaProps: ComputedRef<Record<string, string | undefined>>
}

/** Labels an item of a group (via `Field.Item` or `Field.Root`) without registering a value. */
export function useFieldLabelable(options: UseFieldLabelableOptions = {}): FieldLabelableApi {
  const labelable = useFieldLabelableContext()
  const id = useId(options.id, 'base-ui-control')

  if (labelable) {
    watch(
      id,
      (value) => {
        labelable.controlId.value = value
      },
      { immediate: true },
    )
    onScopeDispose(() => {
      if (labelable.controlId.value === id.value) labelable.controlId.value = undefined
    })
  }

  const labelId = computed(() => labelable?.labelId.value)
  const describedBy = computed(() => labelable?.messageIds.value.join(' ') || undefined)
  return {
    id,
    labelId,
    describedBy,
    ariaProps: computed(() => ({
      'aria-labelledby': labelId.value,
      'aria-describedby': describedBy.value,
    })),
  }
}

export interface UseFieldControlOptions extends UseFieldLabelableOptions {
  /** Reactive getter of the control's current value (`formValues`, `dirty`, `filled`, `validate`). */
  value: () => unknown
  /** The control's own `name`; the `Field.Root` `name` takes precedence. */
  name?: MaybeRefOrGetter<string | undefined>
  /** The control's own `disabled`; combined with `Field.Root`, `Field.Item` and `Fieldset`. */
  disabled?: MaybeRefOrGetter<boolean | undefined>
  /** Element whose native constraint validation is used, e.g. a visually hidden `<input>`. */
  validationElement?: MaybeElementRef
  /** Element focused when this field is the first invalid one on submit. Defaults to `validationElement`. */
  focusElement?: MaybeElementRef
}

export interface FieldControlApi extends FieldLabelableApi {
  /** The surrounding `Field.Root` context, `null` when used standalone. */
  field: FieldRootContext | null
  name: ComputedRef<string | undefined>
  disabled: ComputedRef<boolean>
  invalid: ComputedRef<boolean>
  state: ComputedRef<FieldState>
  /** `data-disabled`, `data-valid`, `data-invalid`, `data-dirty`, `data-touched`, `data-filled`, `data-focused`. */
  stateAttrs: ComputedRef<Record<string, string | undefined>>
  /** `id`, `aria-labelledby`, `aria-describedby` and `aria-invalid` to spread on the control. */
  controlProps: ComputedRef<Record<string, string | undefined>>
  /** Call from the control's focus handler. */
  onFocus: () => void
  /** Call from the control's blur handler (marks touched, validates in `onBlur` mode). */
  onBlur: () => void
  /** Call after the value changed through user interaction (clears form errors, validates). */
  onValueChange: () => void
  /** Runs validation immediately. */
  validate: () => void | Promise<void>
}

/** Integrates the control that owns a value with `Field`, `Fieldset` and `Form`. */
export function useFieldControl(options: UseFieldControlOptions): FieldControlApi {
  const field = useFieldContext()
  const item = useFieldItemContext()
  const labelable = useFieldLabelable(options)

  if (field) {
    const unregister = field.registerControl({
      getValue: options.value,
      validationElement: () => unrefElement(options.validationElement),
      focusElement: () =>
        unrefElement(options.focusElement) ?? unrefElement(options.validationElement),
      name: () => toValue(options.name),
    })
    onScopeDispose(unregister)
  }

  const disabled = computed(
    () => !!field?.disabled.value || !!item?.disabled.value || !!toValue(options.disabled),
  )
  const invalid = computed(() => !!field?.invalid.value)
  const state = computed<FieldState>(() => ({
    ...(field?.state.value ?? {
      touched: false,
      dirty: false,
      valid: null,
      filled: false,
      focused: false,
    }),
    disabled: disabled.value,
  }))

  return {
    ...labelable,
    field,
    name: computed(() => field?.name.value ?? toValue(options.name)),
    disabled,
    invalid,
    state,
    stateAttrs: computed(() => fieldStateAttrs(state.value)),
    controlProps: computed(() => ({
      id: labelable.id.value,
      ...labelable.ariaProps.value,
      'aria-invalid': invalid.value ? 'true' : undefined,
    })),
    onFocus: () => field?.setFocused(true),
    onBlur: () => field?.handleBlur(),
    onValueChange: () => field?.handleValueChange(),
    validate: () => field?.validate(),
  }
}
