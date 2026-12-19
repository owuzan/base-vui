<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import type { FocusTarget } from '../../internal/focus'
import type { PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import DialogPopup from '../dialog/DialogPopup.vue'
import { useDrawerRootContext, type DrawerSwipeDirection } from './context'
import { useDrawerSwipe } from './useDrawerSwipe'

export interface DrawerPopupProps extends PrimitiveProps {
  /** Element to focus when the drawer opens. Defaults to the first tabbable element. */
  initialFocus?: FocusTarget
  /** Element to focus when the drawer closes. Defaults to the element focused before opening. */
  finalFocus?: FocusTarget
}

export interface DrawerPopupState {
  open: boolean
  transitionStatus: TransitionStatus
  expanded: boolean
  nested: boolean
  nestedDrawerOpen: boolean
  nestedDrawerSwiping: boolean
  swipeDirection: DrawerSwipeDirection
  swiping: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DrawerPopupProps>(), {
  as: 'div',
  initialFocus: undefined,
  finalFocus: undefined,
})
defineSlots<{ default?: (state: DrawerPopupState) => unknown }>()

const attrs = useAttrs()
const ctx = useDrawerRootContext('Popup')
const { onPointerDown } = useDrawerSwipe(ctx)

const state = computed<DrawerPopupState>(() => ({
  open: ctx.dialog.open.value,
  transitionStatus: ctx.dialog.transitionStatus.value,
  expanded: ctx.expanded.value,
  nested: !!ctx.parent,
  nestedDrawerOpen: ctx.nestedOpenCount.value > 0,
  nestedDrawerSwiping: ctx.nestedSwiping.value,
  swipeDirection: ctx.swipeDirection.value,
  swiping: ctx.swiping.value,
}))

const px = (value: number) => `${value}px`

const popupProps = computed(() =>
  mergeProps(
    {
      onPointerdown: onPointerDown,
      style: {
        '--drawer-swipe-movement-x': px(ctx.movement.value.x),
        '--drawer-swipe-movement-y': px(ctx.movement.value.y),
        '--drawer-snap-point-offset': px(ctx.snapOffset.value),
        '--drawer-height':
          ctx.popupSize.value.height > 0 &&
          (ctx.hasNestedDrawer.value || ctx.dialog.transitionStatus.value === 'ending')
            ? px(ctx.popupSize.value.height)
            : undefined,
        '--drawer-frontmost-height': px(ctx.frontmostHeight.value),
        '--drawer-swipe-strength': ctx.strength.value,
        '--nested-drawers': ctx.nestedOpenCount.value,
        '--nested-dialogs': null,
      },
      'data-nested-dialog-open': null,
    },
    dataAttrs({
      expanded: state.value.expanded,
      nestedDrawerOpen: state.value.nestedDrawerOpen,
      nestedDrawerSwiping: state.value.nestedDrawerSwiping,
      swipeDirection: state.value.swipeDirection,
      swipeDismiss: ctx.swipeDismissed.value,
      swiping: state.value.swiping || ctx.swipeAreaProgress.value !== null,
    }),
    attrs,
    ctx.swipeAreaProgress.value !== null ? { style: { transition: 'none' } } : {},
  ),
)
</script>

<template>
  <DialogPopup
    :as="as"
    :as-child="asChild"
    :initial-focus="props.initialFocus"
    :final-focus="props.finalFocus"
    v-bind="popupProps"
  >
    <slot v-bind="state" />
  </DialogPopup>
</template>
