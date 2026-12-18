<script setup lang="ts">
import type { PopupHandle } from '../../internal/floating'
import type { MenuHighlightDetails, MenuOpenChangeDetails, MenuRootActions } from './context'
import { useMenuRoot, type MenuRootSharedProps } from './useMenuRoot'

export interface MenuRootProps extends MenuRootSharedProps {
  /** Whether the menu is modal: page scroll is locked and outside presses only close the menu. */
  modal?: boolean
  /** Connects detached triggers created with `Menu.createHandle()` and opens it imperatively. */
  handle?: PopupHandle<unknown>
  /** Id of the trigger the menu is anchored to (controlled, `v-model:trigger-id`). */
  triggerId?: string | null
  /** Id of the trigger an initially open menu is anchored to (uncontrolled). */
  defaultTriggerId?: string | null
  /**
   * Accepted for Base UI parity. It only affects submenus, and a nested menu is always a
   * `Menu.SubmenuRoot` here, so it has no effect on `Menu.Root`.
   */
  closeParentOnEsc?: boolean
}

export interface MenuRootState {
  open: boolean
  /** Payload of the active trigger. */
  payload: unknown
}

const props = withDefaults(defineProps<MenuRootProps>(), {
  open: undefined,
  defaultOpen: false,
  modal: true,
  orientation: 'vertical',
  loopFocus: true,
  highlightItemOnHover: true,
  triggerId: undefined,
  defaultTriggerId: undefined,
})

const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: MenuOpenChangeDetails]
  openChangeComplete: [open: boolean]
  itemHighlighted: [item: HTMLElement | undefined, details: MenuHighlightDetails]
  'update:triggerId': [triggerId: string | null]
}>()

defineSlots<{ default?: (state: MenuRootState) => unknown }>()

const ctx = useMenuRoot({
  kind: 'menu',
  props,
  handle: props.handle,
  triggerId: () => props.triggerId,
  defaultTriggerId: props.defaultTriggerId,
  onTriggerIdChange: (id) => emit('update:triggerId', id),
  onUpdateOpen: (open) => emit('update:open', open),
  onOpenChange: (open, details) => emit('openChange', open, details),
  onOpenChangeComplete: (open) => emit('openChangeComplete', open),
  onItemHighlighted: (item, details) => emit('itemHighlighted', item, details),
})

defineExpose<MenuRootActions>({
  close: () => ctx.setOpen(false, { reason: 'imperative-action', event: undefined }),
  unmount: () => ctx.unmount(),
})
</script>

<template>
  <slot :open="ctx.open.value" :payload="ctx.payload.value" />
</template>
