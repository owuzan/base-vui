import {
  computed,
  nextTick,
  onMounted,
  ref,
  shallowRef,
  toValue,
  watch,
  type InputHTMLAttributes,
  type MaybeRefOrGetter,
} from 'vue'
import { useForwardElement } from '../../internal/primitive'
import { useId, visuallyHiddenInput } from '../../utils'

export interface UseCheckableControlOptions {
  role: 'checkbox' | 'switch' | 'radio'
  checked: () => boolean
  indeterminate?: () => boolean
  disabled: () => boolean
  readOnly: () => boolean
  required: () => boolean
  nativeButton: () => boolean
  /** Explicit tabindex for the root while enabled (roving focus). */
  tabIndex?: MaybeRefOrGetter<number | undefined>
  /** Called from the hidden input's `change` event, the single path for every user toggle. */
  onToggle: (event: Event) => void
  onFocus?: (event: FocusEvent) => void
  onBlur?: (event: FocusEvent) => void
}

function getDefaultSubmitter(form: HTMLFormElement): HTMLElement | undefined {
  for (const el of Array.from(form.elements)) {
    if (
      (el instanceof HTMLButtonElement && el.type === 'submit') ||
      (el instanceof HTMLInputElement && (el.type === 'submit' || el.type === 'image'))
    ) {
      return el
    }
  }
  return undefined
}

/**
 * Checkbox, Switch and Radio roots: every activation clicks a visually hidden native input whose
 * `change` event drives the state, so wrapping `<label>`s and `Field.Label` work natively.
 */
export function useCheckableControl(options: UseCheckableControlOptions) {
  const { forwardRef, element: rootEl } = useForwardElement()
  const inputEl = shallowRef<HTMLInputElement | null>(null)
  const implicitLabelId = ref<string>()
  const generatedLabelId = useId(undefined, 'base-ui-label')

  // A `<span role="checkbox">` is not labelable, so a wrapping `<label>` is linked explicitly, and
  // written right away so the name is correct as soon as mount returns.
  onMounted(() => {
    const root = rootEl.value
    const label = root?.closest('label')
    if (!root || !label || label.htmlFor) return
    if (!label.id) label.id = generatedLabelId.value
    implicitLabelId.value = label.id
    if (!root.hasAttribute('aria-labelledby')) root.setAttribute('aria-labelledby', label.id)
  })

  function syncInput() {
    nextTick(() => {
      const input = inputEl.value
      if (!input) return
      input.checked = options.checked()
      if (options.indeterminate) input.indeterminate = options.indeterminate()
    })
  }

  function onRootClick(event: MouseEvent) {
    event.preventDefault()
    if (options.disabled() || options.readOnly()) return
    inputEl.value?.click()
  }

  function onRootKeydown(event: KeyboardEvent) {
    if (event.target !== event.currentTarget) return
    if (event.key === ' ' && !options.nativeButton()) event.preventDefault()
    if (event.key !== 'Enter' || event.defaultPrevented) return
    event.preventDefault()
    if (options.role === 'switch') {
      ;(event.currentTarget as HTMLElement).click()
    } else if (options.role === 'checkbox') {
      submitOnEnter(event)
    }
  }

  // Enter does not toggle a checkbox but submits its form like a native one, unless a handler
  // further up calls `preventDefault()` during this dispatch.
  function submitOnEnter(event: KeyboardEvent) {
    const form = inputEl.value?.form
    if (!form) return
    const preventDefault = event.preventDefault
    let prevented = false
    event.preventDefault = () => {
      prevented = true
      preventDefault.call(event)
    }
    setTimeout(() => {
      event.preventDefault = preventDefault
      if (!prevented) getDefaultSubmitter(form)?.click()
    })
  }

  function onRootKeyup(event: KeyboardEvent) {
    if (event.target !== event.currentTarget || event.key !== ' ') return
    if (options.nativeButton()) return
    ;(event.currentTarget as HTMLElement).click()
  }

  function onInputChange(event: Event) {
    if (options.disabled() || options.readOnly()) {
      syncInput()
      return
    }
    options.onToggle(event)
    syncInput()
  }

  function onInputClick(event: MouseEvent) {
    // The click forwarded from the root is an implementation detail: ancestors already got one.
    event.stopPropagation()
    if (options.readOnly()) event.preventDefault()
  }

  const rootProps = computed(() => {
    const disabled = options.disabled()
    const indeterminate = options.indeterminate?.() ?? false
    const native = options.nativeButton()
    return {
      role: options.role,
      'aria-labelledby': implicitLabelId.value,
      type: native ? 'button' : undefined,
      disabled: native && disabled ? true : undefined,
      'aria-checked': indeterminate ? 'mixed' : options.checked() ? 'true' : 'false',
      'aria-disabled': disabled ? 'true' : undefined,
      'aria-readonly': options.readOnly() ? 'true' : undefined,
      'aria-required': options.required() && options.role !== 'radio' ? 'true' : undefined,
      tabindex: disabled ? -1 : (toValue(options.tabIndex) ?? 0),
      onClick: onRootClick,
      onKeydown: onRootKeydown,
      onKeyup: onRootKeyup,
      onFocus: options.onFocus,
      onBlur: options.onBlur,
    }
  })

  // `indeterminate` is a DOM property only: binding it would render `indeterminate="false"` on the server.
  watch(
    [inputEl, () => options.indeterminate?.() ?? false],
    ([input, indeterminate]) => {
      if (input) input.indeterminate = indeterminate
    },
    { flush: 'post' },
  )

  const inputProps = computed<InputHTMLAttributes>(() => ({
    type: options.role === 'radio' ? 'radio' : 'checkbox',
    checked: options.checked(),
    disabled: options.disabled() || undefined,
    required: options.required() || undefined,
    'aria-hidden': 'true',
    tabindex: -1,
    style: visuallyHiddenInput,
    onChange: onInputChange,
    onClick: onInputClick,
    onFocus: () => rootEl.value?.focus(),
  }))

  const inputRef = (el: unknown) => {
    inputEl.value = el instanceof HTMLInputElement ? el : null
  }

  return { forwardRef, rootEl, inputEl, inputRef, rootProps, inputProps }
}
