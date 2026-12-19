<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import {
  useFloatingPositioner,
  type Align,
  type FloatingPositionerProps,
  type Side,
} from '../../internal/floating'
import { Primitive } from '../../internal/primitive'
import { provideMenuPositionerContext, useMenuRootContext, type MenuInstant } from './context'

export type MenuPositionerProps = FloatingPositionerProps

export interface MenuPositionerState {
  open: boolean
  side: Side
  align: Align
  anchorHidden: boolean
  nested: boolean
  instant: MenuInstant | undefined
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenuPositionerProps>(), {
  as: 'div',
  side: undefined,
  align: undefined,
  anchor: undefined,
  collisionAvoidance: undefined,
})
defineSlots<{ default?: (state: MenuPositionerState) => unknown }>()

const ctx = useMenuRootContext('Positioner')
const nested = ctx.kind === 'submenu'

function isInContextMenu() {
  let menu: typeof ctx | null = ctx
  while (menu.parent) menu = menu.parent
  return menu.kind === 'context-menu'
}

// Context menu trees always use fixed positioning; root context menus also sit just off the
// pointer and never pad their arrow (Base UI defaults).
const resolvedProps = isInContextMenu()
  ? new Proxy(props, {
      get(target, key) {
        if (key === 'positionMethod') return 'fixed'
        const value = Reflect.get(target, key)
        if (value !== undefined || ctx.kind !== 'context-menu') return value
        const atPointer = target.side === undefined && target.align !== 'center'
        if (key === 'sideOffset') return atPointer ? -5 : 0
        if (key === 'alignOffset') return atPointer ? 2 : 0
        if (key === 'arrowPadding') return 0
        return value
      },
    })
  : props

const { forwardRef, positioner, context, rootProps } = useFloatingPositioner({
  props: resolvedProps,
  attrs: useAttrs(),
  open: () => ctx.open.value,
  mounted: () => ctx.mounted.value,
  anchor: () => ctx.anchor.value,
  positionerEl: ctx.positionerEl,
  side: () => (nested || ctx.menubar?.orientation.value === 'vertical' ? 'inline-end' : 'bottom'),
  align: () => (ctx.kind === 'menu' && !ctx.menubar ? 'center' : 'start'),
  state: () => ({ nested, instant: ctx.instant.value }),
})
provideMenuPositionerContext(context)

const state = computed<MenuPositionerState>(() => ({
  open: ctx.open.value,
  side: positioner.side.value,
  align: positioner.align.value,
  anchorHidden: positioner.anchorHidden.value,
  nested,
  instant: ctx.instant.value,
}))
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="rootProps">
    <slot v-bind="state" />
  </Primitive>
</template>
