<script setup lang="ts">
import { computed, onScopeDispose, ref, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import { useComboboxRootContext } from './context'

export type ComboboxInputGroupProps = PrimitiveProps

export interface ComboboxInputGroupState {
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
withDefaults(defineProps<ComboboxInputGroupProps>(), { as: 'div' })
defineSlots<{ default?: (state: ComboboxInputGroupState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('InputGroup')
const { forwardRef, element } = useForwardElement(ctx.inputGroupEl)
const pressed = ref(false)
onScopeDispose(() => {
  if (ctx.inputGroupEl.value === element.value) ctx.inputGroupEl.value = null
})

function onMousedown(event: MouseEvent) {
  if (event.target !== event.currentTarget || ctx.disabled.value) return
  event.preventDefault()
  ctx.focusInput()
}

function onPointerdown() {
  pressed.value = true
  window.addEventListener('pointerup', () => (pressed.value = false), { once: true })
}

const placeholder = computed(() => (ctx.variant === 'combobox' ? !ctx.hasValue.value : undefined))

const state = computed(
  () =>
    ({
      ...ctx.field.state.value,
      open: ctx.open.value,
      disabled: ctx.disabled.value,
      readOnly: ctx.readOnly.value,
      popupSide: ctx.popupSide.value,
      listEmpty: ctx.listEmpty.value,
      ...(placeholder.value === undefined ? {} : { placeholder: placeholder.value }),
    }) as ComboboxInputGroupState,
)

const rootProps = computed(() =>
  mergeProps(
    { role: 'group', onMousedown, onPointerdown },
    ctx.field.stateAttrs.value,
    dataAttrs({
      popupOpen: ctx.open.value,
      popupSide: ctx.open.value ? ctx.popupSide.value : undefined,
      listEmpty: ctx.listEmpty.value,
      pressed: pressed.value,
      disabled: ctx.disabled.value,
      readonly: ctx.readOnly.value,
      placeholder: placeholder.value,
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
