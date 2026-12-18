<script setup lang="ts">
import {
  computed,
  nextTick,
  onScopeDispose,
  ref,
  shallowRef,
  useAttrs,
  watch,
  type CSSProperties,
} from 'vue'
import {
  useFloatingPositioner,
  type Align,
  type FloatingPositionerProps,
  type Side,
} from '../../internal/floating'
import { Primitive } from '../../internal/primitive'
import { dataAttrs, useEventListener } from '../../utils'
import { provideSelectPositionerContext, useSelectRootContext } from './context'

export interface SelectPositionerProps extends FloatingPositionerProps {
  /** Overlap the trigger so the selected item lines up with the value (not for touch input). */
  alignItemWithTrigger?: boolean
}

export interface SelectPositionerState {
  open: boolean
  side: Side | 'none'
  align: Align
  anchorHidden: boolean
  instant: 'click' | 'dismiss' | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<SelectPositionerProps>(), {
  as: 'div',
  alignItemWithTrigger: true,
  side: 'bottom',
  align: 'center',
  anchor: undefined,
  collisionAvoidance: undefined,
})
defineSlots<{ default?: (state: SelectPositionerState) => unknown }>()

const ctx = useSelectRootContext('Positioner')

const fallback = ref(false)
const alignedStyle = shallowRef<CSSProperties | null>(null)
const aligned = computed(
  () =>
    props.alignItemWithTrigger &&
    !ctx.filter &&
    ctx.openMethod.value !== 'touch' &&
    !fallback.value,
)
watch(aligned, (value) => (ctx.alignedMode.value = value), { immediate: true })

const { forwardRef, element, positioner, context, rootProps } = useFloatingPositioner({
  props,
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  enabled: () => ctx.mounted.value && !aligned.value,
  anchor: () => ctx.triggerEl.value,
  positionerEl: ctx.positionerEl,
  positionerAttrs: () =>
    dataAttrs({
      side: side.value,
      align: align.value,
      anchorHidden: anchorHidden.value,
      instant: ctx.instant.value,
    }),
  style: () =>
    aligned.value
      ? (alignedStyle.value ?? { position: 'fixed', top: '0px', left: '0px' })
      : positioner.floatingStyles.value,
})

watch(
  () => ctx.mounted.value,
  (mounted) => {
    if (!mounted) fallback.value = false
  },
)

// Layout offsets ignore transforms, e.g. a scaled popup while it has `data-starting-style`.
function layoutOffset(el: HTMLElement, ancestor: HTMLElement) {
  let top = 0
  let left = 0
  let node: HTMLElement | null = el
  while (node && node !== ancestor) {
    top += node.offsetTop
    left += node.offsetLeft
    const parent = node.offsetParent as HTMLElement | null
    if (parent && parent !== ancestor) {
      top += parent.clientTop - parent.scrollTop
      left += parent.clientLeft - parent.scrollLeft
    } else if (parent === ancestor) {
      top += parent.clientTop
      left += parent.clientLeft
    }
    node = parent
  }
  return { top, left }
}

function collisionPadding() {
  const padding = props.collisionPadding ?? 5
  if (typeof padding === 'number') {
    return { top: padding, right: padding, bottom: padding, left: padding }
  }
  const { top = 0, right = 0, bottom = 0, left = 0 } = padding
  return { top, right, bottom, left }
}

const TRIGGER_COLLISION_THRESHOLD = 20
const DEFAULT_MIN_HEIGHT = 100

function fallBack() {
  alignedStyle.value = null
  fallback.value = true
}

async function alignWithTrigger() {
  const positionerEl = element.value
  const trigger = ctx.triggerEl.value
  const scroller = ctx.scrollerEl.value
  if (!positionerEl || !trigger || !scroller) return
  const triggerRect = trigger.getBoundingClientRect()
  const viewportWidth = document.documentElement.clientWidth
  const viewportHeight = document.documentElement.clientHeight
  if (
    triggerRect.top < TRIGGER_COLLISION_THRESHOLD ||
    triggerRect.bottom > viewportHeight - TRIGGER_COLLISION_THRESHOLD
  ) {
    fallBack()
    return
  }

  const anchorVars = {
    '--anchor-width': `${triggerRect.width}px`,
    '--anchor-height': `${triggerRect.height}px`,
  }
  alignedStyle.value = {
    position: 'fixed',
    top: '0px',
    left: '0px',
    ...anchorVars,
    '--available-height': 'none',
  }
  ctx.alignedScrollerHeight.value = 'none'
  await nextTick()
  scroller.scrollTop = 0

  const items = ctx.collection.items.value
  const index = ctx.selectedIndex.value
  const item = items[index >= 0 ? index : 0]
  if (!item) return
  const target = item.data.textElement ?? item.element
  const valueRect = (ctx.valueEl.value ?? trigger).getBoundingClientRect()
  const targetOffset = layoutOffset(target, positionerEl)
  const targetHeight = target.offsetHeight
  const padding = collisionPadding()

  const naturalHeight = positionerEl.offsetHeight
  const chrome = naturalHeight - scroller.offsetHeight
  const offsetX = targetOffset.left
  const offsetY = targetOffset.top

  let top = valueRect.top + (valueRect.height - targetHeight) / 2 - offsetY
  let scrollTop = 0
  if (top < padding.top) {
    scrollTop = padding.top - top
    top = padding.top
  }
  const height = Math.min(naturalHeight - scrollTop, viewportHeight - padding.bottom - top)
  const minHeight = Math.min(
    naturalHeight,
    parseFloat(getComputedStyle(positionerEl).minHeight) || DEFAULT_MIN_HEIGHT,
  )
  if (height < minHeight - 0.5) {
    fallBack()
    return
  }
  const maxLeft = viewportWidth - padding.right - positionerEl.offsetWidth
  const left = Math.max(padding.left, Math.min(valueRect.left - offsetX, maxLeft))

  alignedStyle.value = {
    position: 'fixed',
    top: `${top}px`,
    left: `${left}px`,
    ...anchorVars,
    '--available-width': `${viewportWidth - padding.left - padding.right}px`,
    '--available-height': `${Math.floor(height)}px`,
    '--transform-origin': `${triggerRect.left + triggerRect.width / 2 - left}px ${
      triggerRect.top + triggerRect.height / 2 - top
    }px`,
  }
  ctx.alignedScrollerHeight.value = `${Math.floor(height - chrome)}px`
  await nextTick()
  scroller.scrollTop = scrollTop
}

ctx.positionPopup.value = async () => {
  if (aligned.value) await alignWithTrigger()
  ctx.updateScroll()
}

const side = computed<Side | 'none'>(() => (aligned.value ? 'none' : positioner.side.value))
const align = computed<Align>(() => positioner.align.value)
const anchorHidden = computed(() => positioner.anchorHidden.value)

provideSelectPositionerContext({ ...context, side, align, anchorHidden })

watch(
  () => (ctx.mounted.value ? positioner.side.value : null),
  (value) => (ctx.popupSide.value = value),
  { immediate: true },
)
onScopeDispose(() => (ctx.popupSide.value = null))

// A popup aligned over the trigger would end up misplaced after a viewport resize.
useEventListener(
  () => (aligned.value && ctx.open.value ? window : null),
  'resize',
  (event: UIEvent) => ctx.setOpen(false, 'window-resize', event),
)

const state = computed<SelectPositionerState>(() => ({
  open: ctx.open.value,
  side: side.value,
  align: align.value,
  anchorHidden: anchorHidden.value,
  instant: ctx.instant.value,
}))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
