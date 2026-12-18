<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { useDirection } from '../../internal/direction'
import { Primitive, type PrimitiveProps, useForwardElement } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import {
  OTPFieldCollection,
  useOTPFieldRootContext,
  type OTPFieldInvalidReason,
  type OTPFieldRootState,
} from './context'
import { removeOTPCharacter, replaceOTPValue } from './otp'

export type OTPFieldInputProps = PrimitiveProps

export interface OTPFieldInputState extends OTPFieldRootState {
  /** Whether this slot holds a character. */
  filled: boolean
  index: number
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<OTPFieldInputProps>(), { as: 'input' })
defineSlots<{ default?: (state: OTPFieldInputState) => unknown }>()

const attrs = useAttrs()
const ctx = useOTPFieldRootContext('Input')
const direction = useDirection()
const { forwardRef, element } = useForwardElement()
const { index } = OTPFieldCollection.useCollectionItem(element, () => undefined)

// While an IME composes, browsers report the accumulating text through `input` events; it is
// buffered here and committed once on `compositionend`.
const composingValue = ref<string | null>(null)

const slotValue = computed(() => ctx.value.value[index.value] ?? '')

const state = computed<OTPFieldInputState>(() => ({
  ...ctx.state.value,
  value: slotValue.value,
  filled: slotValue.value !== '',
  index: index.value,
}))

function commit(raw: string, reason: OTPFieldInvalidReason, event: Event) {
  const input = event.currentTarget as HTMLInputElement
  const value = ctx.value.value
  const next = ctx.normalizeInput(raw, reason, event)
  if (next === '') {
    // Typing edits the slot in place: clear it, or restore its character when everything typed
    // was rejected. An empty or fully rejected paste changes nothing.
    if (reason === 'input-change') {
      if (raw === '') {
        ctx.setValue(removeOTPCharacter(value, index.value), 'input-clear', event)
      } else {
        input.value = slotValue.value
        if (slotValue.value !== '') input.select()
      }
    }
    return
  }
  ctx.setValue(
    replaceOTPValue(
      value,
      index.value,
      next,
      ctx.length.value,
      ctx.validationType.value,
      ctx.normalizeValue.value,
    ),
    reason,
    event,
    Math.min(index.value + Array.from(next).length, ctx.length.value - 1),
  )
}

function onMousedown(event: MouseEvent) {
  if (ctx.disabled.value) return
  event.preventDefault()
  ctx.focusInput(index.value)
}

function onFocus(event: FocusEvent) {
  if (ctx.disabled.value) return
  ctx.handleInputFocus(index.value, event)
}

function onCompositionstart() {
  // Some Android keyboards report every edit as composing, so Android commits through `input`.
  if (!/Android/i.test(navigator.userAgent)) composingValue.value = slotValue.value
}

function onCompositionend(event: CompositionEvent) {
  if (composingValue.value == null) return
  composingValue.value = null
  if (!ctx.disabled.value && !ctx.readOnly.value) {
    commit((event.currentTarget as HTMLInputElement).value, 'input-change', event)
  }
}

function onInput(event: Event) {
  const input = event.currentTarget as HTMLInputElement
  if (ctx.disabled.value || ctx.readOnly.value) {
    input.value = slotValue.value
    return
  }
  if (composingValue.value != null) {
    composingValue.value = input.value
    return
  }
  const raw = input.value
  // The DOM keeps typed text when the value does not change; render the stored character.
  input.value = slotValue.value
  commit(raw, 'input-change', event)
}

function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || ctx.disabled.value || composingValue.value != null) return
  const input = event.currentTarget as HTMLInputElement
  const value = ctx.value.value
  const i = index.value
  const lastIndex = Math.max(ctx.length.value - 1, 0)
  const endIndex = Math.min(value.length, lastIndex)
  const boundary = (event.ctrlKey || event.metaKey) && !event.altKey
  const rtl = direction.value === 'rtl'
  const stop = () => {
    event.preventDefault()
    event.stopPropagation()
  }

  let target: number | undefined
  if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
    target = boundary ? 0 : i - 1
  } else if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
    target = boundary ? endIndex : Math.min(lastIndex, i + 1)
  } else if (event.key === 'Home' || event.key === 'ArrowUp') {
    target = 0
  } else if (event.key === 'End' || event.key === 'ArrowDown') {
    target = endIndex
  }
  if (target != null) {
    stop()
    ctx.focusInput(target)
    return
  }
  if (ctx.readOnly.value) return

  if (event.key === 'Backspace' && boundary) {
    stop()
    ctx.setValue('', 'keyboard', event, 0)
    return
  }
  if (event.key === 'Delete') {
    stop()
    ctx.setValue(removeOTPCharacter(value, i), 'keyboard', event, i)
    return
  }
  const fullSelection = input.selectionStart === 0 && input.selectionEnd === input.value.length
  if (event.key.length === 1 && fullSelection && slotValue.value === event.key) {
    stop()
    if (i < ctx.length.value - 1) ctx.focusInput(i + 1)
    return
  }
  if (event.key === 'Backspace') {
    stop()
    const targetIndex = Math.max(0, i - 1)
    const deleteIndex = slotValue.value === '' ? targetIndex : i
    ctx.setValue(removeOTPCharacter(value, deleteIndex), 'keyboard', event, targetIndex)
  }
}

function onPaste(event: ClipboardEvent) {
  if (ctx.disabled.value || ctx.readOnly.value) return
  let raw: string
  try {
    raw = event.clipboardData?.getData('text/plain') ?? ''
  } catch {
    return
  }
  event.preventDefault()
  commit(raw, 'input-paste', event)
}

const rootProps = computed(() => {
  const i = index.value
  const first = i <= 0
  const id = ctx.id.value
  const {
    'aria-label': ariaLabelAttr,
    'aria-labelledby': ariaLabelledByAttr,
    ...rest
  } = attrs as Record<string, unknown>
  // The first slot is named by the field label; `aria-label` only names later slots.
  const ariaLabel = first ? undefined : (ariaLabelAttr as string | undefined)
  return mergeProps(
    {
      // Slot indexes are unknown before mount (SSR, hydration): omit ids rather than duplicate them.
      id: i < 0 ? undefined : first ? id : `${id}-${i + 1}`,
      value: composingValue.value ?? slotValue.value,
      type: ctx.mask.value ? 'password' : 'text',
      inputmode: ctx.inputMode.value,
      autocomplete: first ? ctx.autoComplete.value : 'off',
      autocorrect: 'off',
      spellcheck: 'false',
      enterkeyhint: i === ctx.length.value - 1 ? 'done' : 'next',
      // Only the first slot has a max length, so password managers do not prompt on later slots.
      maxlength: first ? ctx.length.value : undefined,
      tabindex: ctx.activeIndex.value === i ? 0 : -1,
      disabled: ctx.disabled.value,
      form: ctx.form.value,
      pattern: ctx.pattern.value,
      readonly: ctx.readOnly.value,
      required: ctx.required.value,
      'aria-label': ariaLabel,
      'aria-labelledby':
        ariaLabel == null
          ? ((ariaLabelledByAttr as string | undefined) ?? ctx.inputAriaLabelledBy.value)
          : undefined,
      'aria-invalid': !ctx.disabled.value && ctx.invalid.value ? 'true' : undefined,
      onMousedown,
      onFocus,
      onBlur: ctx.handleInputBlur,
      onCompositionstart,
      onCompositionend,
      onInput,
      onKeydown,
      onPaste,
    },
    { ...ctx.stateAttrs.value, 'data-filled': slotValue.value !== '' ? '' : undefined },
    rest,
  )
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
