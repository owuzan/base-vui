import { computed, onScopeDispose, toValue, type MaybeRefOrGetter } from 'vue'
import { useButton } from '../../internal/button'
import { mergeProps, useTimeout } from '../../utils'
import { useNumberFieldRootContext } from './context'

const START_AUTO_CHANGE_DELAY = 400
const CHANGE_VALUE_TICK_DELAY = 60

export interface UseNumberFieldButtonOptions {
  part: string
  direction: 1 | -1
  disabled: MaybeRefOrGetter<boolean | undefined>
  native: MaybeRefOrGetter<boolean | undefined>
}

/** Increment/Decrement behaviour: single step on press, auto-repeat while held, commit on release. */
export function useNumberFieldButton(options: UseNumberFieldButtonOptions) {
  const ctx = useNumberFieldRootContext(options.part)
  const reason = options.direction > 0 ? 'increment-press' : 'decrement-press'
  const timeout = useTimeout()
  let pressed = false
  let stopListening: (() => void) | undefined

  const atLimit = computed(() => {
    const value = ctx.value.value
    if (value == null) return false
    const limit = options.direction > 0 ? ctx.max.value : ctx.min.value
    return limit != null && (options.direction > 0 ? value >= limit : value <= limit)
  })

  const disabled = computed(
    () => !!toValue(options.disabled) || ctx.disabled.value || atLimit.value,
  )
  const inert = computed(() => disabled.value || ctx.readOnly.value)

  function step(event: Event) {
    const changed = ctx.incrementValue(options.direction, reason, event)
    ctx.syncInputValue()
    return changed
  }

  function stop(event?: Event) {
    if (!pressed) return
    pressed = false
    timeout.clear()
    stopListening?.()
    stopListening = undefined
    ctx.commitValue(reason, event)
  }

  function tick(event: PointerEvent) {
    if (!pressed || inert.value) return stop(event)
    step(event)
    timeout.start(CHANGE_VALUE_TICK_DELAY, () => tick(event))
  }

  function onPointerdown(event: PointerEvent) {
    if (event.button !== 0 || inert.value) return
    event.preventDefault()
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') ctx.focusInput()
    pressed = true
    step(event)
    timeout.start(START_AUTO_CHANGE_DELAY, () => tick(event))
    const doc = (event.currentTarget as HTMLElement).ownerDocument
    const onRelease = (e: Event) => stop(e)
    doc.addEventListener('pointerup', onRelease, true)
    doc.addEventListener('pointercancel', onRelease, true)
    stopListening = () => {
      doc.removeEventListener('pointerup', onRelease, true)
      doc.removeEventListener('pointercancel', onRelease, true)
    }
  }

  function onClick(event: MouseEvent) {
    // Pointer presses are handled on pointerdown; `detail === 0` is a keyboard or assistive tech click.
    if (event.detail !== 0 || inert.value) return
    if (step(event)) ctx.commitValue(reason, event)
  }

  onScopeDispose(() => {
    timeout.clear()
    stopListening?.()
  })

  // Read-only steppers stay focusable and are announced as unavailable through `aria-disabled`.
  const buttonProps = useButton({
    disabled: inert,
    native: options.native,
    focusableWhenDisabled: true,
  })

  const props = computed(() =>
    mergeProps(buttonProps.value, {
      disabled: toValue(options.native) !== false && disabled.value ? true : undefined,
      tabindex: -1,
      'aria-label': options.direction > 0 ? 'Increase' : 'Decrease',
      'aria-controls': ctx.field.id.value,
      style: { WebkitUserSelect: 'none', userSelect: 'none' },
      onPointerdown,
      onClick,
      onContextmenu: (event: Event) => {
        if (pressed) event.preventDefault()
      },
    }),
  )

  return { props, disabled }
}
