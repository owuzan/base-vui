import { computed, useAttrs } from 'vue'
import { useForwardElement } from '../../internal/primitive'
import { useTransitionStatus, type TransitionStatus } from '../../internal/transition'
import { dataAttrs, mergeProps } from '../../utils'
import { useMenuItemIndicatorContext } from './context'

export interface MenuItemIndicatorState {
  checked: boolean
  disabled: boolean
  highlighted: boolean
  transitionStatus: TransitionStatus
}

/** Shared by Menu.CheckboxItemIndicator and Menu.RadioItemIndicator. */
export function useItemIndicator(part: string, item: string, keepMounted: () => boolean) {
  const attrs = useAttrs()
  const ctx = useMenuItemIndicatorContext(part, item)
  const { forwardRef, element } = useForwardElement()
  const { mounted, transitionAttrs, transitionStatus } = useTransitionStatus(ctx.checked, element)

  const state = computed<MenuItemIndicatorState>(() => ({
    checked: ctx.checked.value,
    disabled: ctx.disabled.value,
    highlighted: ctx.highlighted.value,
    transitionStatus: transitionStatus.value,
  }))
  const visible = computed(() => mounted.value || keepMounted())
  const rootProps = computed(() =>
    mergeProps(
      { 'aria-hidden': 'true', hidden: !mounted.value || undefined },
      transitionAttrs.value,
      dataAttrs({
        checked: ctx.checked.value,
        unchecked: !ctx.checked.value,
        disabled: ctx.disabled.value,
        highlighted: ctx.highlighted.value,
      }),
      attrs,
    ),
  )
  return { forwardRef, visible, state, rootProps }
}
