<script setup lang="ts">
import { computed, onScopeDispose, ref, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { useTypeahead } from '../../internal/composite'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { contains, dataAttrs, mergeProps, useAnimationFrame } from '../../utils'
import { useComboboxRootContext } from './context'

export interface ComboboxTriggerProps extends PrimitiveProps {
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface ComboboxTriggerState {
  open: boolean
  disabled: boolean
  readOnly: boolean
  popupSide: string | null
  listEmpty: boolean
  placeholder: boolean
  touched: boolean
  dirty: boolean
  valid: boolean | null
  filled: boolean
  focused: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxTriggerProps>(), {
  as: 'button',
  nativeButton: true,
})
defineSlots<{ default?: (state: ComboboxTriggerState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('Trigger')
const { forwardRef, element } = useForwardElement(ctx.triggerEl)
const pressed = ref(false)
onScopeDispose(() => {
  if (ctx.triggerEl.value === element.value) ctx.triggerEl.value = null
})

const disabled = computed(() => ctx.disabled.value || props.disabled)
const buttonProps = useButton({
  disabled,
  native: () => props.nativeButton,
  tabIndex: () => (ctx.hasExternalInput.value ? -1 : 0),
})

const placeholder = computed(() => (ctx.variant === 'combobox' ? !ctx.hasValue.value : undefined))

const state = computed(
  () =>
    ({
      ...ctx.field.state.value,
      open: ctx.open.value,
      disabled: disabled.value,
      readOnly: ctx.readOnly.value,
      popupSide: ctx.popupSide.value,
      listEmpty: ctx.listEmpty.value,
      ...(placeholder.value === undefined ? {} : { placeholder: placeholder.value }),
    }) as ComboboxTriggerState,
)

const openFrame = useAnimationFrame()
let pointerType: string | undefined
let pressHandled = false
let pressRect: DOMRect | undefined

function onPointerdown(event: PointerEvent) {
  pointerType = event.pointerType
  pressed.value = true
  window.addEventListener('pointerup', () => (pressed.value = false), { once: true })
}

// Like Base UI, a press toggles the popup on mousedown. The toggle waits a frame so the browser's
// own mousedown focus lands on the trigger first, and the popup records it as the return target.
function onMousedown(event: MouseEvent) {
  if (event.button !== 0 || disabled.value) return
  pressHandled = true
  const external = ctx.hasExternalInput.value
  if (pointerType !== 'touch' && external) {
    event.preventDefault()
    ctx.focusInput()
  }
  const wasOpen = ctx.open.value
  if (!wasOpen && !external) {
    pressRect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    document.addEventListener('mouseup', onPressRelease, { once: true, capture: true })
  }
  openFrame.request(() => ctx.setOpen(!wasOpen, 'trigger-press', event))
}

// Releasing a press outside the trigger and the popup cancels the open.
function onPressRelease(event: MouseEvent) {
  const trigger = ctx.triggerEl.value
  const target = event.target as Node | null
  if (!trigger || !ctx.open.value) return
  if ([trigger, ctx.positionerEl.value, ctx.listEl.value].some((el) => contains(el, target))) return
  const { clientX: x, clientY: y } = event
  // Focusing the popup can scroll the page, so the trigger's rect at press time counts too.
  const inside = (rect: DOMRect | undefined) =>
    !!rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
  if (inside(trigger.getBoundingClientRect()) || inside(pressRect)) return
  ctx.setOpen(false, 'cancel-open', event)
}
onScopeDispose(() => document.removeEventListener('mouseup', onPressRelease, { capture: true }))

function onClick(event: MouseEvent) {
  const handledByPress = pressHandled && event.detail !== 0
  pressHandled = false
  pointerType = undefined
  if (handledByPress) return
  ctx.setOpen(!ctx.open.value, 'trigger-press', event)
  if (ctx.hasExternalInput.value) ctx.focusInput()
}

const typeahead = useTypeahead({
  labels: () => ctx.registeredValues().map((value) => ctx.itemToStringLabel(value)),
  currentIndex: () => {
    const selected = ctx.selectedValues.value[0]
    return selected === undefined
      ? -1
      : ctx.registeredValues().findIndex((value) => ctx.isEqual(value, selected))
  },
  onMatch: (index) => ctx.commitValue(ctx.registeredValues()[index], 'none'),
})

function onKeydown(event: KeyboardEvent) {
  if (ctx.open.value || disabled.value) return
  const typeaheadEnabled = ctx.variant === 'combobox' && !ctx.multiple.value && !ctx.readOnly.value
  if (typeaheadEnabled && typeahead.onKeydown(event)) {
    event.preventDefault()
    return
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    event.stopPropagation()
    ctx.setOpen(true, 'list-navigation', event)
    ctx.focusInput()
  }
}

const rootProps = computed(() => {
  const isControl = !ctx.hasExternalInput.value
  return mergeProps(
    buttonProps.value,
    isControl
      ? {
          ...ctx.field.controlProps.value,
          'aria-labelledby': ctx.labelId.value ?? ctx.field.controlProps.value['aria-labelledby'],
          role: 'combobox',
          'aria-haspopup': 'dialog',
          'aria-controls': ctx.open.value ? ctx.popupEl.value?.id || ctx.popupId.value : undefined,
          'aria-required': ctx.required.value ? 'true' : undefined,
          'aria-readonly': ctx.readOnly.value ? 'true' : undefined,
          onFocus: ctx.field.onFocus,
          onBlur: ctx.field.onBlur,
        }
      : {
          'aria-haspopup': 'listbox',
          'aria-controls': ctx.open.value ? ctx.listId.value : undefined,
        },
    {
      'aria-expanded': ctx.open.value ? 'true' : 'false',
      onMousedown,
      onPointerdown,
      onClick,
      onKeydown,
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
      placeholder: placeholder.value,
    }),
    attrs,
  )
})
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
