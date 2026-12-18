import { computed, shallowRef, toValue, type MaybeRefOrGetter, type WritableComputedRef } from 'vue'

export interface UseControllableStateOptions<T> {
  /** Getter for the controlled prop. `undefined` means uncontrolled. */
  prop: () => T | undefined
  /** Initial value when uncontrolled (read once). */
  defaultProp: MaybeRefOrGetter<T>
  /** Called with every new value, e.g. `(v) => emit('update:open', v)`. */
  onChange?: (value: T) => void
}

/** Controlled when `prop()` is defined, internal otherwise; writes call `onChange` on change. */
export function useControllableState<T>(
  options: UseControllableStateOptions<T>,
): WritableComputedRef<T> {
  const internal = shallowRef(toValue(options.defaultProp)) as { value: T }
  const isControlled = () => options.prop() !== undefined

  return computed<T>({
    get: () => (isControlled() ? (options.prop() as T) : internal.value),
    set: (value) => {
      const current = isControlled() ? (options.prop() as T) : internal.value
      if (Object.is(current, value)) return
      if (!isControlled()) internal.value = value
      options.onChange?.(value)
    },
  })
}
