<script setup lang="ts">
import { computed, onScopeDispose, ref, useAttrs, watch } from 'vue'
import { platform } from '../../internal/platform'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps, useTimeout } from '../../utils'
import { useComboboxRootContext, useInsidePopup } from './context'

export interface ComboboxInputProps extends PrimitiveProps {
  /** Whether the input should ignore user interaction. */
  disabled?: boolean
}

export interface ComboboxInputState {
  open: boolean
  popupSide: string | null
  listEmpty: boolean
  disabled: boolean
  readOnly: boolean
  touched: boolean
  dirty: boolean
  valid: boolean | null
  filled: boolean
  focused: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxInputProps>(), { as: 'input' })
defineSlots<{ default?: (state: ComboboxInputState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('Input')
const insidePopup = useInsidePopup()
const { forwardRef, element } = useForwardElement<HTMLInputElement>()
const pressed = ref(false)

watch(
  element,
  (el) => {
    ctx.inputEl.value = el
    ctx.inputInsidePopup.value = insidePopup
  },
  { immediate: true },
)
if (!insidePopup) ctx.externalInputs.value++
onScopeDispose(() => {
  if (!insidePopup) ctx.externalInputs.value--
  if (ctx.inputEl.value === element.value) ctx.inputEl.value = null
})
if (!insidePopup) {
  ctx.externalInputs.value++
  onScopeDispose(() => ctx.externalInputs.value--)
}

const disabled = computed(() => ctx.disabled.value || props.disabled)

const state = computed<ComboboxInputState>(() => ({
  ...ctx.field.state.value,
  open: ctx.open.value,
  popupSide: ctx.popupSide.value,
  listEmpty: ctx.listEmpty.value,
  disabled: disabled.value,
  readOnly: ctx.readOnly.value,
}))

const activeDescendant = computed(() => {
  if (!ctx.open.value && !ctx.inline.value) return undefined
  return ctx.highlightedElement.value?.id || undefined
})

const touchOpenTimeout = useTimeout()
let pointerType: string | undefined
// A pending touch open is stale once typing opened the popup or a selection closed it.
watch(ctx.open, () => touchOpenTimeout.clear())

// Opens on press like Base UI. Touch waits briefly so the virtual keyboard and viewport settle
// before the popup is positioned.
function onMousedown(event: MouseEvent) {
  const touch = pointerType === 'touch'
  pointerType = undefined
  if (event.button !== 0 || ctx.open.value || disabled.value || ctx.inline.value) return
  if (!ctx.openOnInputClick.value) return
  if (touch && !insidePopup) {
    touchOpenTimeout.start(100, () => ctx.setOpen(true, 'input-press', event))
  } else ctx.setOpen(true, 'input-press', event)
}

// While an IME composes, the text is shown but not committed, so filtering waits for the commit.
const composingValue = ref<string | null>(null)

function onCompositionstart(event: CompositionEvent) {
  if (platform.android) return
  composingValue.value = (event.target as HTMLInputElement).value
}

function onCompositionend(event: CompositionEvent) {
  if (composingValue.value === null) return
  composingValue.value = null
  ctx.onInput(event)
}

function onInput(event: Event) {
  if (composingValue.value === null) return ctx.onInput(event)
  const text = (event.target as HTMLInputElement).value
  composingValue.value = text
  if (text.trim() && !ctx.open.value && !ctx.inline.value && !ctx.readOnly.value) {
    ctx.setOpen(true, 'input-change', event)
  }
}

function onPointerdown(event: PointerEvent) {
  pointerType = event.pointerType
  pressed.value = true
  window.addEventListener('pointerup', () => (pressed.value = false), { once: true })
}

const isAutocomplete = ctx.variant === 'autocomplete'
const isPlainInput = computed(() => !element.value || element.value.tagName === 'INPUT')
const plainInputProps = {
  autocomplete: 'off',
  spellcheck: 'false',
  autocorrect: 'off',
  autocapitalize: 'none',
}

const rootProps = computed(() =>
  mergeProps(
    {
      ...ctx.field.controlProps.value,
      'aria-labelledby': insidePopup
        ? ctx.field.controlProps.value['aria-labelledby']
        : (ctx.labelId.value ?? ctx.field.controlProps.value['aria-labelledby']),
      type: 'text',
      role: 'combobox',
      value: composingValue.value ?? ctx.inputValue.value,
      ...(isPlainInput.value ? plainInputProps : {}),
      'aria-autocomplete': ctx.readOnly.value ? 'none' : isAutocomplete ? ctx.mode.value : 'list',
      'aria-expanded': ctx.open.value || ctx.inline.value ? 'true' : 'false',
      'aria-haspopup': ctx.inline.value ? undefined : ctx.grid.value ? 'grid' : 'listbox',
      'aria-controls': ctx.open.value || ctx.inline.value ? ctx.listId.value : undefined,
      'aria-activedescendant': activeDescendant.value,
      'aria-readonly': ctx.readOnly.value ? 'true' : undefined,
      'aria-required': !isAutocomplete && ctx.required.value ? 'true' : undefined,
      disabled: disabled.value || undefined,
      readonly: ctx.readOnly.value || undefined,
      required: isAutocomplete ? ctx.required.value || undefined : undefined,
      name: isAutocomplete ? ctx.name.value : undefined,
      form: isAutocomplete ? ctx.form.value : undefined,
      onInput,
      onCompositionstart,
      onCompositionend,
      onKeydown: ctx.onInputKeydown,
      onMousedown,
      onPointerdown,
      onFocus: ctx.field.onFocus,
      onBlur: ctx.onInputBlur,
    },
    ctx.field.stateAttrs.value,
    dataAttrs({
      popupOpen: ctx.open.value,
      popupSide: ctx.open.value ? ctx.popupSide.value : undefined,
      listEmpty: ctx.listEmpty.value,
      pressed: pressed.value,
      disabled: disabled.value,
      readonly: ctx.readOnly.value,
      required: ctx.required.value,
    }),
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
