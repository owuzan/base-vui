import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'

export interface UseButtonOptions {
  disabled?: MaybeRefOrGetter<boolean | undefined>
  /** Keep the button focusable (and announced as disabled) while disabled. */
  focusableWhenDisabled?: MaybeRefOrGetter<boolean | undefined>
  /** Whether the rendered element is a native `<button>`. */
  native?: MaybeRefOrGetter<boolean | undefined>
  tabIndex?: MaybeRefOrGetter<number | undefined>
}

function isNativeTarget(event: Event) {
  return event.target === event.currentTarget
}

/**
 * Button semantics for every pressable part (Base UI `useButton`). Disabled presses are blocked
 * before other handlers run, so spread these props before user listeners.
 */
export function useButton(options: UseButtonOptions = {}): ComputedRef<Record<string, unknown>> {
  return computed(() => {
    const disabled = !!toValue(options.disabled)
    const focusableWhenDisabled = !!toValue(options.focusableWhenDisabled)
    const native = toValue(options.native) ?? true
    const tabIndex = toValue(options.tabIndex)

    const block = (event: Event) => {
      if (!disabled) return false
      event.preventDefault()
      event.stopImmediatePropagation()
      return true
    }

    const handlers = {
      onClick: (event: MouseEvent) => {
        block(event)
      },
      onMousedown: (event: MouseEvent) => {
        block(event)
      },
      onPointerdown: (event: PointerEvent) => {
        block(event)
      },
      onKeydown: (event: KeyboardEvent) => {
        if (disabled) {
          // Only activation keys are blocked: navigation keys (arrows, Escape...) must still
          // reach composite containers and layers when a disabled button keeps focus.
          if (event.key === 'Enter' || event.key === ' ') block(event)
          return
        }
        if (native || !isNativeTarget(event)) return
        if (event.key === ' ') {
          event.preventDefault()
        } else if (event.key === 'Enter') {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement).click()
        }
      },
      onKeyup: (event: KeyboardEvent) => {
        if (disabled) {
          block(event)
          return
        }
        if (native || !isNativeTarget(event)) return
        if (event.key === ' ') (event.currentTarget as HTMLElement).click()
      },
    }

    if (native) {
      return {
        type: 'button',
        disabled: disabled && !focusableWhenDisabled ? true : undefined,
        'aria-disabled': disabled && focusableWhenDisabled ? 'true' : undefined,
        tabindex: tabIndex,
        ...handlers,
      }
    }
    return {
      role: 'button',
      tabindex: disabled && !focusableWhenDisabled ? -1 : (tabIndex ?? 0),
      'aria-disabled': disabled ? 'true' : undefined,
      ...handlers,
    }
  })
}
