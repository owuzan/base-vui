<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useDirection } from '../../internal/direction'
import type { Align, Side } from '../../internal/floating'
import { useFocusScope, type FocusTarget } from '../../internal/focus'
import { isExemptTarget } from '../../internal/layer'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import type { TransitionStatus } from '../../internal/transition'
import { contains, dataAttrs, getLastInteractionType, getTabbables, mergeProps } from '../../utils'
import {
  provideMenuCollection,
  useMenuRootContext,
  useOptionalMenuPositionerContext,
  type MenuInstant,
  type MenuRootContext,
} from './context'

export interface MenuPopupProps extends PrimitiveProps {
  /** Element to focus when the menu closes. `false` keeps focus where it is. */
  finalFocus?: FocusTarget
}

export interface MenuPopupState {
  open: boolean
  side: Side | undefined
  align: Align | undefined
  nested: boolean
  /** Whether transitions should be skipped, and why. */
  instant: MenuInstant | undefined
  transitionStatus: TransitionStatus
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuPopupProps>(), {
  as: 'div',
  finalFocus: undefined,
})
defineSlots<{ default?: (state: MenuPopupState) => unknown }>()

const attrs = useAttrs()
const ctx = useMenuRootContext('Popup')
const positioner = useOptionalMenuPositionerContext()
const direction = useDirection()
const { forwardRef, element } = useForwardElement(ctx.popupEl)
ctx.collection.value = provideMenuCollection()

function resolveInitialFocus(): FocusTarget {
  const which = ctx.pendingHighlight.value
  const input = ctx.inputEl.value
  if (input) {
    const interaction = getLastInteractionType()
    if (ctx.openReason.value === 'trigger-hover') return false
    if (which) ctx.highlight(which)
    return interaction === 'touch' || interaction === 'pen' ? element.value : input
  }
  if (which) {
    const index = which === 'first' ? ctx.roving.first() : ctx.roving.last()
    const item = ctx.collection.value?.elements.value[index]
    if (item) {
      ctx.highlightedIndex.value = index
      return item
    }
  }
  return ctx.openReason.value === 'trigger-hover' ? false : element.value
}

function resolveFinalFocus(): FocusTarget {
  if (props.finalFocus !== undefined) return props.finalFocus
  const details = ctx.closeDetails.value
  const reason = details?.reason
  if (reason === 'sibling-open' || reason === 'trigger-hover') return false
  const event = details?.event
  if (ctx.kind === 'menu' && event instanceof KeyboardEvent && event.key === 'Tab') {
    if (!event.shiftKey) return tabbableAfterTrigger() ?? ctx.triggerEl.value ?? undefined
  }
  if (reason === 'focus-out' && details?.event?.type === 'focusout') return false
  if (ctx.kind === 'submenu') return ctx.parent?.open.value ? ctx.triggerEl.value : false
  if (ctx.kind === 'context-menu') return undefined
  return ctx.triggerEl.value ?? undefined
}

useFocusScope({
  active: ctx.open,
  container: element,
  trapped: false,
  layer: ctx.layer,
  initialFocus: resolveInitialFocus,
  finalFocus: resolveFinalFocus,
  defaultInitialFocus: 'container',
})

// Tab leaves the menu like it would leave the trigger: focus moves to the next tabbable after it.
function tabbableAfterTrigger(): HTMLElement | undefined {
  const trigger = ctx.triggerEl.value
  if (!trigger) return undefined
  const menus: MenuRootContext[] = []
  const collect = (menu: MenuRootContext) => {
    menus.push(menu)
    menu.children.forEach(collect)
  }
  collect(ctx)
  return getTabbables(trigger.ownerDocument.body).find(
    (el) =>
      !contains(trigger, el) &&
      !menus.some((menu) => contains(menu.positionerEl.value, el)) &&
      !!(trigger.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING),
  )
}

function getTopMenu(): MenuRootContext {
  let top = ctx
  while (top.parent) top = top.parent
  return top
}

function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || !contains(element.value, event.target as Node)) return
  const rtl = direction.value === 'rtl'
  const vertical = ctx.orientation.value === 'vertical'
  if (ctx.kind === 'submenu') {
    const closeKey = vertical ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp'
    if (event.key === closeKey) {
      event.preventDefault()
      event.stopPropagation()
      ctx.setOpen(false, { reason: 'list-navigation', event })
      return
    }
  }
  const menubar = ctx.menubar
  if (menubar && menubar.orientation.value === 'horizontal' && vertical) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      const forward = (event.key === 'ArrowRight') !== rtl
      menubar.navigateFromMenu(ctx, forward ? 1 : -1, event)
      return
    }
  }
  if (event.target === ctx.inputEl.value && event.key !== 'Tab') return
  if (event.key === 'Tab') {
    event.preventDefault()
    ctx.closeAll({ reason: 'focus-out', event })
    return
  }
  ctx.setHighlightCause('keyboard', event)
  ctx.roving.onKeydown(event)
}

function onFocusout(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  const top = getTopMenu()
  if (!next || !top.open.value) return
  if (top.layer.contains(next, { triggers: true }) || isExemptTarget(next)) return
  top.setOpen(false, { reason: 'focus-out', event })
}

const state = computed<MenuPopupState>(() => ({
  open: ctx.open.value,
  side: positioner?.side.value,
  align: positioner?.align.value,
  nested: ctx.kind === 'submenu',
  instant: ctx.instant.value,
  transitionStatus: ctx.transitionStatus.value,
}))

const rootProps = computed(() =>
  mergeProps(
    {
      id: ctx.popupId.value,
      role: ctx.filter ? 'dialog' : 'menu',
      tabindex: -1,
      'aria-labelledby': ctx.kind === 'context-menu' ? undefined : ctx.triggerId.value,
      'aria-orientation':
        !ctx.filter && ctx.orientation.value === 'horizontal' ? 'horizontal' : undefined,
      hidden: !ctx.mounted.value || undefined,
      onKeydown,
      onFocusout,
    },
    ctx.transitionAttrs.value,
    dataAttrs({
      open: ctx.open.value,
      closed: !ctx.open.value,
      side: state.value.side,
      align: state.value.align,
      nested: state.value.nested,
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
