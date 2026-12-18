<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps, useEventListener } from '../../utils'
import { useNumberFieldRootContext, type NumberFieldInputState } from './context'
import { hasNumberFormatRoundingOptions, removeFloatingPointErrors } from './validate'

export interface NumberFieldInputProps extends PrimitiveProps {
  /** Announced role description of the input. */
  ariaRoledescription?: string
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<NumberFieldInputProps>(), {
  as: 'input',
  ariaRoledescription: 'Number field',
})

defineSlots<{ default?: (state: NumberFieldInputState) => unknown }>()

const attrs = useAttrs()
const ctx = useNumberFieldRootContext('Input')
const { forwardRef, element } = useForwardElement<HTMLInputElement>()

watch(
  element,
  (el) => {
    ctx.inputEl.value = el
  },
  { immediate: true },
)

const SIGN_RE = /[-+\u2212\u2012\u2013\u2014\uFE63\uFF0D]/

/** A second sign or decimal separator is only accepted when it replaces the selected one. */
function isDuplicateSymbol(event: KeyboardEvent) {
  const { key } = event
  const isSign = SIGN_RE.test(key)
  if (!isSign && key !== ctx.decimalSeparator.value) return false
  const text = ctx.inputValue.value
  const index = isSign ? text.search(SIGN_RE) : text.indexOf(key)
  if (index < 0) return false
  const { selectionStart, selectionEnd } = event.currentTarget as HTMLInputElement
  return !(
    selectionStart != null &&
    selectionEnd != null &&
    selectionStart <= index &&
    index < selectionEnd
  )
}

const canEdit = () => !ctx.disabled.value && !ctx.readOnly.value

const FORMAT_CONTROL_RE = /\p{Cf}/u

/** Whether every character can be part of a number in the current locale and format. */
function isValidCharacterString(text: string) {
  const allowed = ctx.allowedChars.value
  return Array.from(text).every(
    (ch) => allowed.has(ch) || SIGN_RE.test(ch) || FORMAT_CONTROL_RE.test(ch),
  )
}

function onInput(event: Event) {
  const target = event.currentTarget as HTMLInputElement
  const text = target.value
  if (text.trim() === '') {
    ctx.allowInputSync.value = false
    ctx.inputValue.value = text
    ctx.setValue(null, 'input-clear', event)
    return
  }
  // Rejected text (IME, drop, programmatic insertion) is restored and is not a manual edit.
  if (!isValidCharacterString(text)) {
    const previous = ctx.inputValue.value
    const caret = Math.max(
      0,
      (target.selectionStart ?? text.length) - text.length + previous.length,
    )
    target.value = previous
    target.setSelectionRange(caret, caret)
    return
  }
  ctx.allowInputSync.value = false
  ctx.inputValue.value = text
  const parsed = ctx.parse(text)
  if (parsed === null) return
  const reason =
    (event as InputEvent).inputType === 'insertFromPaste' ? 'input-paste' : 'input-change'
  ctx.setValue(parsed, reason, event)
}

function onPaste(event: ClipboardEvent) {
  if (event.defaultPrevented || !canEdit() || !event.clipboardData) return
  const pasted = event.clipboardData.getData('text/plain')
  event.preventDefault()
  const target = event.currentTarget as HTMLInputElement
  const text = ctx.inputValue.value
  const start = target.selectionStart ?? text.length
  const end = target.selectionEnd ?? text.length
  const next = text.slice(0, start) + pasted + text.slice(end)
  const parsed = isValidCharacterString(next) ? ctx.parse(next) : null
  if (parsed === null) return
  ctx.allowInputSync.value = false
  ctx.setValue(parsed, 'input-paste', event)
  ctx.inputValue.value = next
  target.value = next
  const caret = start + pasted.length
  target.setSelectionRange(caret, caret)
}

function onBlur(event: FocusEvent) {
  ctx.field.onBlur()
  if (!canEdit()) return
  const hadManualInput = !ctx.allowInputSync.value
  const hadPendingCommit = ctx.hasPendingCommit()
  const previous = ctx.value.value
  const text = ctx.inputValue.value
  ctx.allowInputSync.value = true
  if (text.trim() === '') {
    const canceled = !ctx.setValue(null, 'input-clear', event) && ctx.value.value !== null
    ctx.syncInputValue()
    if (!canceled && (hadManualInput || hadPendingCommit || previous !== null))
      ctx.commitValue('input-clear', event)
    return
  }
  // Without a manual edit the text is only the formatted display: re-parsing it would lose
  // precision (rounded or compact formats), so the numeric value stays authoritative.
  let committed = hadManualInput ? ctx.parse(text) : ctx.value.value
  if (committed === null) {
    ctx.syncInputValue()
    return
  }
  const format = ctx.formatOptions.value
  if (hasNumberFormatRoundingOptions(format))
    committed = removeFloatingPointErrors(committed, format)
  const shouldUpdate = !Object.is(committed, ctx.value.value) && !Number.isNaN(committed)
  if (shouldUpdate && !ctx.setValue(committed, 'input-blur', event)) {
    ctx.syncInputValue()
    return
  }
  ctx.syncInputValue()
  if (hadManualInput || shouldUpdate || hadPendingCommit) ctx.commitValue('input-blur', event)
}

function onKeydown(event: KeyboardEvent) {
  // keyCode 229 covers IME composition in Safari, where `isComposing` is unreliable.
  if (!canEdit() || event.defaultPrevented || event.isComposing || event.keyCode === 229) return
  const { key } = event
  const isStepKey = key === 'ArrowUp' || key === 'ArrowDown'
  if (event.ctrlKey || event.metaKey || (event.altKey && !isStepKey)) return
  if (key.length === 1) {
    if (ctx.allowedChars.value.has(key) && !isDuplicateSymbol(event)) return
    event.preventDefault()
    event.stopPropagation()
    return
  }
  const boundary = key === 'Home' ? ctx.min.value : key === 'End' ? ctx.max.value : undefined
  if (!isStepKey && boundary == null) return
  event.preventDefault()
  event.stopPropagation()
  // Typed text that is not yet committed is the base of the step.
  const currentValue = ctx.allowInputSync.value ? null : ctx.parse(ctx.inputValue.value)
  ctx.allowInputSync.value = true
  const changed =
    boundary != null
      ? ctx.setValue(boundary, 'keyboard', event)
      : ctx.incrementValue(key === 'ArrowUp' ? 1 : -1, 'keyboard', event, { currentValue })
  ctx.syncInputValue()
  if (changed) ctx.commitValue('keyboard', event)
}

useEventListener(
  element,
  'wheel',
  (event: WheelEvent) => {
    const el = element.value
    // Ctrl + wheel is pinch-zoom.
    if (!ctx.allowWheelScrub.value || !canEdit() || !el || event.ctrlKey) return
    if (el.ownerDocument.activeElement !== el) return
    // Shift + wheel arrives on the horizontal axis in some browsers; other horizontal gestures
    // scroll the page instead.
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY)
    const delta = event.shiftKey && horizontal ? event.deltaX : event.deltaY
    if (delta === 0 || (!event.shiftKey && horizontal)) return
    event.preventDefault()
    ctx.allowInputSync.value = true
    if (ctx.incrementValue(delta > 0 ? -1 : 1, 'wheel', event)) ctx.commitValue('wheel', event)
    ctx.syncInputValue()
  },
  { passive: false },
)

const inputProps = computed(() =>
  mergeProps(
    {
      ...ctx.field.controlProps.value,
      type: 'text',
      value: ctx.inputValue.value,
      inputmode: ctx.inputMode.value,
      autocomplete: 'off',
      autocorrect: 'off',
      spellcheck: 'false',
      'aria-roledescription': props.ariaRoledescription,
      required: ctx.required.value || undefined,
      disabled: ctx.disabled.value || undefined,
      readonly: ctx.readOnly.value || undefined,
      onInput,
      onKeydown,
      onPaste,
      onFocus: ctx.field.onFocus,
      onBlur,
    },
    ctx.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="inputProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
