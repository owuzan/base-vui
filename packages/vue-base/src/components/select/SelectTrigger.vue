<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useButton } from '../../internal/button'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import type { Side } from '../../internal/floating'
import { contains, dataAttrs, focusElement, mergeProps } from '../../utils'
import type { FieldState } from '../field'
import { useSelectRootContext, type SelectOpenMethod } from './context'

export interface SelectTriggerProps extends PrimitiveProps {
  /** Whether the trigger should ignore user interaction. Combined with the Root `disabled`. */
  disabled?: boolean
  /** Set to `false` when rendering something other than a native `<button>`. */
  nativeButton?: boolean
}

export interface SelectTriggerState extends FieldState {
  open: boolean
  disabled: boolean
  readOnly: boolean
  required: boolean
  placeholder: boolean
  value: unknown
  popupSide: Side | null
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectTriggerProps>(), {
  as: 'button',
  nativeButton: true,
})
defineSlots<{ default?: (state: SelectTriggerState) => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Trigger')
const { forwardRef } = useForwardElement(ctx.triggerEl)

const disabled = computed(() => ctx.disabled.value || props.disabled)
const buttonProps = useButton({ disabled, native: () => props.nativeButton })

let pointerType: string | undefined

function onPointerdown(event: PointerEvent) {
  pointerType = event.pointerType
}

function onMousedown(event: MouseEvent) {
  if (event.button !== 0 || pointerType === 'touch' || disabled.value) return
  // Opening on press (not click) allows press-drag-release selection. Preventing the default
  // keeps the trigger from stealing focus back from the popup.
  event.preventDefault()
  if (ctx.open.value) {
    ctx.setOpen(false, 'trigger-press', event)
    return
  }
  ctx.openMethod.value = (pointerType as SelectOpenMethod | undefined) ?? 'mouse'
  ctx.triggerPress.active = true
  ctx.triggerPress.time = performance.now()
  pressRect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  document.addEventListener('mouseup', onPressRelease, { once: true, capture: true })
  ctx.setOpen(true, 'trigger-press', event)
}

let pressRect: DOMRect | undefined

// Releasing a trigger press outside the trigger and the popup cancels the open.
function onPressRelease(event: MouseEvent) {
  setTimeout(() => (ctx.triggerPress.active = false))
  const trigger = ctx.triggerEl.value
  const target = event.target as Node | null
  if (!trigger || !ctx.open.value) return
  if (contains(trigger, target) || contains(ctx.positionerEl.value, target)) return
  const { clientX: x, clientY: y } = event
  // Focusing the popup can scroll the page, so the trigger's rect at press time counts too.
  const inside = (rect: DOMRect | undefined) =>
    !!rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
  if (inside(trigger.getBoundingClientRect()) || inside(pressRect)) return
  ctx.setOpen(false, 'cancel-open', event)
}

function onClick(event: MouseEvent) {
  const touch = pointerType === 'touch' && event.detail !== 0
  pointerType = undefined
  if (!touch && event.detail !== 0) return
  ctx.openMethod.value = touch ? 'touch' : 'keyboard'
  ctx.openHighlight.value = 'first'
  ctx.setOpen(!ctx.open.value, 'trigger-press', event)
}

function onKeydown(event: KeyboardEvent) {
  if (disabled.value) return
  if (ctx.open.value) {
    // With a filter input, the input owns the keyboard while the popup is open.
    const input = ctx.filter?.inputEl.value
    if (!input) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      focusElement(input, { preventScroll: true })
      ctx.filter!.onKeydown(event)
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      focusElement(input, { preventScroll: true })
    }
    return
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    ctx.openMethod.value = 'keyboard'
    ctx.openHighlight.value = event.key === 'ArrowUp' ? 'last' : 'first'
    ctx.setOpen(true, 'list-navigation', event)
    return
  }
  if (ctx.triggerTypeahead(event)) event.preventDefault()
}

function onFocus(event: FocusEvent) {
  ctx.field.onFocus()
  // A popup aligned over the trigger must not hide the focused trigger.
  if (ctx.open.value && ctx.alignedMode.value) ctx.setOpen(false, 'none', event)
}

function onBlur(event: FocusEvent) {
  if (ctx.layer.contains(event.relatedTarget as Node | null)) return
  ctx.field.onBlur()
}

const state = computed<SelectTriggerState>(() => ({
  ...ctx.field.state.value,
  open: ctx.open.value,
  disabled: disabled.value,
  readOnly: ctx.readOnly.value,
  required: ctx.required.value,
  placeholder: !ctx.hasValue.value,
  value: ctx.value.value,
  popupSide: ctx.popupSide.value,
}))

const rootProps = computed(() =>
  mergeProps(
    buttonProps.value,
    {
      ...ctx.field.controlProps.value,
      'aria-labelledby':
        [ctx.labelId.value, ctx.field.controlProps.value['aria-labelledby']]
          .filter(Boolean)
          .join(' ') || undefined,
      role: 'combobox',
      'aria-haspopup': ctx.filter ? 'dialog' : 'listbox',
      'aria-expanded': ctx.open.value ? 'true' : 'false',
      'aria-controls': ctx.open.value
        ? ctx.filter
          ? ctx.popupId.value
          : ctx.listId.value
        : undefined,
      'aria-readonly': ctx.readOnly.value ? 'true' : undefined,
      'aria-required': ctx.required.value ? 'true' : undefined,
      onPointerdown,
      onMousedown,
      onClick,
      onKeydown,
      onFocus,
      onBlur,
    },
    ctx.field.stateAttrs.value,
    dataAttrs({
      popupOpen: ctx.open.value,
      pressed: ctx.open.value,
      popupSide: ctx.popupSide.value ?? undefined,
      disabled: disabled.value,
      readonly: ctx.readOnly.value,
      required: ctx.required.value,
      placeholder: !ctx.hasValue.value,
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
