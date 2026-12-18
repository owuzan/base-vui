<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFocusScope, type FocusTarget } from '../../internal/focus'
import type { TransitionStatus } from '../../internal/transition'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import {
  provideInsidePopup,
  useComboboxRootContext,
  useOptionalComboboxPositionerContext,
} from './context'

export interface ComboboxPopupProps extends PrimitiveProps {
  /** Element to focus on open when the input is inside the popup (defaults to the input). */
  initialFocus?: FocusTarget
  /** Element to focus when the popup closes. `false` keeps focus where it is. */
  finalFocus?: FocusTarget
}

export interface ComboboxPopupState {
  open: boolean
  side: string | undefined
  align: string | undefined
  anchorHidden: boolean
  transitionStatus: TransitionStatus
  empty: boolean
  instant: 'click' | 'dismiss' | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ComboboxPopupProps>(), {
  as: 'div',
  initialFocus: undefined,
  finalFocus: undefined,
})
defineSlots<{ default?: (state: ComboboxPopupState) => unknown }>()

const attrs = useAttrs()
const ctx = useComboboxRootContext('Popup')
const positioner = useOptionalComboboxPositionerContext()
const { forwardRef, element } = useForwardElement(ctx.popupEl)
provideInsidePopup()

useFocusScope({
  active: () => ctx.open.value && !ctx.hasExternalInput.value,
  container: element,
  layer: ctx.layer,
  initialFocus: () => props.initialFocus ?? ctx.inputEl.value ?? undefined,
  finalFocus: () => props.finalFocus,
})

const state = computed<ComboboxPopupState>(() => ({
  open: ctx.open.value,
  side: positioner?.side.value,
  align: positioner?.align.value,
  anchorHidden: !!positioner?.anchorHidden.value,
  transitionStatus: ctx.transitionStatus.value,
  empty: ctx.listEmpty.value,
  instant: ctx.instant.value,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      id: ctx.hasExternalInput.value ? undefined : ctx.popupId.value,
      role: ctx.hasExternalInput.value ? 'presentation' : 'dialog',
      tabindex: -1,
      hidden: !ctx.mounted.value || undefined,
    },
    ctx.transitionAttrs.value,
    dataAttrs({
      open: ctx.open.value,
      closed: !ctx.open.value,
      side: state.value.side,
      align: state.value.align,
      empty: state.value.empty,
      anchorHidden: state.value.anchorHidden,
      instant: state.value.instant,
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
