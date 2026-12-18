<script setup lang="ts">
import { computed, nextTick, useAttrs, watch } from 'vue'
import { useFocusScope, type FocusTarget } from '../../internal/focus'
import { isExemptTarget } from '../../internal/layer'
import { usePortalKeepMounted } from '../../internal/portal'
import type { TransitionStatus } from '../../internal/transition'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { contains, dataAttrs, focusElement, mergeProps } from '../../utils'
import { DISABLE_SCROLLBAR_CLASS, useDisableScrollbarStyle } from '../csp-provider/disableScrollbar'
import { useOptionalSelectPositionerContext, useSelectRootContext } from './context'
import { scrollIntoViewNearest } from './scroll'
import type { Align, Side } from '../../internal/floating'

export interface SelectPopupProps extends PrimitiveProps {
  /** Element to focus when the popup closes. Defaults to the trigger. */
  finalFocus?: FocusTarget
}

export interface SelectPopupState {
  open: boolean
  side: Side | 'none' | undefined
  align: Align | undefined
  transitionStatus: TransitionStatus
  instant: 'click' | 'dismiss' | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectPopupProps>(), {
  as: 'div',
  finalFocus: undefined,
})
defineSlots<{ default?: (state: SelectPopupState) => unknown }>()

const attrs = useAttrs()
const ctx = useSelectRootContext('Popup')
const positioner = useOptionalSelectPositionerContext()
const keepMounted = usePortalKeepMounted()
const { forwardRef, element } = useForwardElement(ctx.popupEl)
useDisableScrollbarStyle(element)

function resolveFinalFocus(): FocusTarget {
  if (props.finalFocus !== undefined) return props.finalFocus
  if (ctx.closeReason.value === 'focus-out') return false
  return ctx.triggerEl.value ?? undefined
}

useFocusScope({
  active: ctx.open,
  container: element,
  trapped: false,
  layer: ctx.layer,
  initialFocus: () => false,
  finalFocus: resolveFinalFocus,
})

// Lay the popup out first (it may overlap the trigger), then highlight and focus the selected
// item, or the first item when opened with the keyboard.
watch(
  () => ctx.open.value && !!element.value,
  async (ready) => {
    if (!ready) return
    await nextTick()
    await ctx.positionPopup.value?.()
    if (!ctx.open.value || !element.value) return
    const selected = ctx.selectedIndex.value
    const filter = ctx.filter
    let index = selected
    if (index < 0 && ctx.openMethod.value === 'keyboard') {
      index = ctx.firstEnabledIndex(ctx.openHighlight.value)
    } else if (index < 0 && filter?.autoHighlight.value === 'always') {
      index = ctx.firstEnabledIndex('first')
    }
    const item = index >= 0 ? ctx.collection.elements.value[index] : undefined
    ctx.highlight(item ? index : -1, 'none')
    if (item && !ctx.alignedMode.value && ctx.scrollerEl.value) {
      scrollIntoViewNearest(ctx.scrollerEl.value, item)
    }
    if (filter) {
      // Touch and pen opens leave the on-screen keyboard closed.
      const touch = ctx.openMethod.value === 'touch' || ctx.openMethod.value === 'pen'
      if (!touch) focusElement(filter.inputEl.value ?? element.value, { preventScroll: true })
    } else {
      focusElement(item ?? element.value, { preventScroll: true })
    }
    ctx.updateScroll()
  },
  { immediate: true, flush: 'post' },
)

function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || !contains(element.value, event.target as Node)) return
  if (event.key === 'Tab') {
    event.preventDefault()
    ctx.setOpen(false, 'focus-out', event)
    return
  }
  if (ctx.filter) {
    if (event.target !== ctx.filter.inputEl.value) {
      // Keys reaching an item (e.g. focused by a screen reader) are handed back to the input.
      focusElement(ctx.filter.inputEl.value, { preventScroll: true })
      ctx.filter.onKeydown(event)
    }
    return
  }
  if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey) {
    ctx.typeahead.lastKeyTime = performance.now()
  }
  ctx.setHighlightEvent(event)
  ctx.roving.onKeydown(event)
  ctx.setHighlightEvent(undefined)
}

function onFocusout(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (!next || !ctx.open.value) return
  if (ctx.layer.contains(next, { triggers: true }) || isExemptTarget(next)) return
  ctx.setOpen(false, 'focus-out', event)
  ctx.field.onBlur()
}

const rendered = computed(() => ctx.mounted.value || keepMounted.value)
const hasList = computed(() => !!ctx.listEl.value)
const state = computed<SelectPopupState>(() => ({
  open: ctx.open.value,
  side: positioner?.side.value,
  align: positioner?.align.value,
  transitionStatus: ctx.transitionStatus.value,
  instant: ctx.instant.value,
}))

const filterable = !!ctx.filter
const role = computed(() => (filterable ? 'dialog' : hasList.value ? 'presentation' : 'listbox'))

const rootProps = computed(() =>
  mergeProps(
    {
      id: filterable ? ctx.popupId.value : hasList.value ? undefined : ctx.listId.value,
      role: role.value,
      tabindex: -1,
      'aria-labelledby': filterable
        ? (ctx.labelId.value ?? ctx.field.labelId.value ?? ctx.triggerEl.value?.id)
        : undefined,
      'aria-multiselectable':
        !filterable && !hasList.value && ctx.multiple.value ? 'true' : undefined,
      hidden: !ctx.mounted.value || undefined,
      style:
        ctx.alignedMode.value && !hasList.value
          ? { maxHeight: ctx.alignedScrollerHeight.value, overflowY: 'auto' }
          : undefined,
      class: ctx.alignedMode.value && !hasList.value ? DISABLE_SCROLLBAR_CLASS : undefined,
      onKeydown,
      onFocusout,
    },
    dataAttrs({
      open: ctx.open.value,
      closed: !ctx.open.value,
      side: state.value.side,
      align: state.value.align,
      instant: ctx.instant.value,
    }),
    ctx.transitionAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="rendered" :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
