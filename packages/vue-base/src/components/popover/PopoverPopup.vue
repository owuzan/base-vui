<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFocusScope, type FocusTarget } from '../../internal/focus'
import { isExemptTarget } from '../../internal/layer'
import type { Align, Side } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import { getLastInteractionType } from '../../utils/dom'
import {
  providePopoverClosePart,
  useOptionalPopoverPositionerContext,
  usePopoverRootContext,
  type PopoverInstantType,
} from './context'

export interface PopoverPopupProps extends PrimitiveProps {
  /** Element to focus when the popover opens. `false` keeps focus where it is. */
  initialFocus?: FocusTarget
  /** Element to focus when the popover closes. `false` keeps focus where it is. */
  finalFocus?: FocusTarget
}

export interface PopoverPopupState {
  open: boolean
  side: Side | undefined
  align: Align | undefined
  transitionStatus: TransitionStatus
  instant: PopoverInstantType
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<PopoverPopupProps>(), {
  as: 'div',
  initialFocus: undefined,
  finalFocus: undefined,
})
defineSlots<{ default?: (state: PopoverPopupState) => unknown }>()

const attrs = useAttrs()
const ctx = usePopoverRootContext('Popup')
const positioner = useOptionalPopoverPositionerContext()
const { forwardRef, element } = useForwardElement(ctx.popupEl)

providePopoverClosePart(ctx.closePartCount)

const trapped = computed(() => ctx.modal.value !== false && ctx.closePartCount.value > 0)

const focusScope = useFocusScope({
  active: ctx.open,
  container: element,
  trapped,
  layer: ctx.layer,
  initialFocus: () => (ctx.openReason.value === 'trigger-hover' ? false : props.initialFocus),
  finalFocus: () => props.finalFocus,
  defaultInitialFocus: () =>
    getLastInteractionType() === 'touch' ? 'container' : 'first-tabbable',
  anchor: ctx.anchorTrigger,
  fallbackFocus: () => ctx.anchorTrigger.value,
  onTabOut: (event) => ctx.setOpen(false, 'focus-out', event),
})

function onFocusout(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (!next || trapped.value || !ctx.open.value) return
  if (ctx.layer.contains(next, { triggers: true }) || isExemptTarget(next)) return
  // Like Base UI, focus going back to where it was before opening does not close the popup:
  // Safari focuses the nearest focusable ancestor when a button is clicked, e.g. another trigger.
  if (next === focusScope.previouslyFocused()) return
  ctx.setOpen(false, 'focus-out', event)
}

const state = computed<PopoverPopupState>(() => ({
  open: ctx.open.value,
  side: positioner?.side.value,
  align: positioner?.align.value,
  transitionStatus: ctx.transitionStatus.value,
  instant: ctx.instant.value,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      id: ctx.popupId.value,
      role: 'dialog',
      tabindex: -1,
      'aria-labelledby': ctx.titleId.value,
      'aria-describedby': ctx.descriptionId.value,
      hidden: !ctx.mounted.value || undefined,
      onFocusout,
    },
    ctx.transitionAttrs.value,
    dataAttrs({
      open: ctx.open.value,
      closed: !ctx.open.value,
      side: state.value.side,
      align: state.value.align,
      instant: ctx.instant.value,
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
