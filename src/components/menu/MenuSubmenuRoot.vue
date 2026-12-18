<script setup lang="ts">
import type { MenuHighlightDetails, MenuOpenChangeDetails, MenuRootActions } from './context'
import { useMenuRoot, type MenuRootSharedProps } from './useMenuRoot'

export interface MenuSubmenuRootProps extends MenuRootSharedProps {
  /** Whether Escape closes the whole menu tree instead of only this submenu. */
  closeParentOnEsc?: boolean
}

export interface MenuSubmenuRootState {
  open: boolean
}

const props = withDefaults(defineProps<MenuSubmenuRootProps>(), {
  open: undefined,
  defaultOpen: false,
  orientation: 'vertical',
  loopFocus: true,
  highlightItemOnHover: true,
})

const emit = defineEmits<{
  'update:open': [open: boolean]
  openChange: [open: boolean, details: MenuOpenChangeDetails]
  openChangeComplete: [open: boolean]
  itemHighlighted: [item: HTMLElement | undefined, details: MenuHighlightDetails]
}>()

defineSlots<{ default?: (state: MenuSubmenuRootState) => unknown }>()

const ctx = useMenuRoot({
  kind: 'submenu',
  props,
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
  <slot :open="ctx.open.value" />
</template>
