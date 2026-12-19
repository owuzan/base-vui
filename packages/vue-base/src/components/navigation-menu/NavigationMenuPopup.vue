<script setup lang="ts">
import { computed, onScopeDispose, useAttrs, watch } from 'vue'
import type { Align, Side } from '../../internal/floating'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import {
  contains,
  dataAttrs,
  focusElement,
  getActiveElement,
  getTabbables,
  mergeProps,
} from '../../utils'
import { useNavigationMenuPositionerContext, useNavigationMenuRootContext } from './context'

export type NavigationMenuPopupProps = PrimitiveProps

export interface NavigationMenuPopupState {
  open: boolean
  side: Side
  align: Align
  anchorHidden: boolean
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<NavigationMenuPopupProps>(), { as: 'nav' })
defineSlots<{ default?: (state: NavigationMenuPopupState) => unknown }>()

const attrs = useAttrs()
const root = useNavigationMenuRootContext('Popup')
const positioner = useNavigationMenuPositionerContext()
const { forwardRef, element } = useForwardElement(root.popupEl)

const observer =
  typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(() => measure(root.activeContent.value))
    : null

function measure(content: HTMLElement | null) {
  if (!content) return
  // Content styled to fill the popup (`height: 100%`) would only report the current popup height,
  // so the viewport is measured unconstrained.
  const viewport = root.viewportEl.value
  const height = viewport?.style.height
  if (viewport) viewport.style.height = 'auto'
  root.popupSize.width = content.offsetWidth
  root.popupSize.height = content.offsetHeight
  if (viewport) viewport.style.height = height ?? ''
}

watch(
  root.activeContent,
  (content) => {
    observer?.disconnect()
    if (!content) return
    observer?.observe(content)
    measure(content)
  },
  { immediate: true, flush: 'post' },
)
onScopeDispose(() => observer?.disconnect())

function onKeydown(event: KeyboardEvent) {
  const popup = element.value
  if (event.key !== 'Tab' || !popup) return
  const tabbables = getTabbables(popup)
  const active = getActiveElement()
  const trigger = root.activeTrigger.value
  if (!tabbables.length || !trigger) return
  if (event.shiftKey && active === tabbables[0]) {
    event.preventDefault()
    focusElement(trigger)
  } else if (!event.shiftKey && active === tabbables[tabbables.length - 1]) {
    event.preventDefault()
    const order = getTabbables(trigger.ownerDocument.body).filter(
      (el) => el === trigger || !(contains(popup, el) || root.layer.contains(el)),
    )
    focusElement(order[order.indexOf(trigger) + 1] ?? trigger)
    root.setValue(null, { reason: 'focus-out', event })
  }
}

const state = computed<NavigationMenuPopupState>(() => ({
  open: root.open.value,
  side: positioner?.side.value ?? 'bottom',
  align: positioner?.align.value ?? 'center',
  anchorHidden: !!positioner?.anchorHidden.value,
  transitionStatus:
    root.transitionAttrs.value['data-starting-style'] !== undefined
      ? 'starting'
      : root.transitionAttrs.value['data-ending-style'] !== undefined
        ? 'ending'
        : root.mounted.value
          ? 'idle'
          : undefined,
}))

const popupProps = computed(() =>
  mergeProps(
    {
      tabindex: -1,
      hidden: root.mounted.value ? undefined : true,
      style:
        root.popupSize.width > 0
          ? {
              '--popup-width': `${root.popupSize.width}px`,
              '--popup-height': `${root.popupSize.height}px`,
            }
          : undefined,
      onKeydown,
      onFocusout: root.onFocusOut,
    },
    dataAttrs({
      open: root.open.value,
      closed: !root.open.value,
      side: positioner?.side.value,
      align: positioner?.align.value,
      anchorHidden: positioner?.anchorHidden.value,
    }),
    root.transitionAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="popupProps">
    <slot v-bind="state" />
  </Primitive>
</template>
