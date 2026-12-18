<script setup lang="ts">
import { ref } from 'vue'
import type { MenuHighlightDetails, MenuOpenChangeDetails, MenuRootActions } from '../menu/context'
import { useMenuRoot, type MenuRootSharedProps } from '../menu/useMenuRoot'
import { provideContextMenuRootContext } from './context'

export type ContextMenuRootProps = MenuRootSharedProps

export interface ContextMenuRootState {
  open: boolean
}

const props = withDefaults(defineProps<ContextMenuRootProps>(), {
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

defineSlots<{ default?: (state: ContextMenuRootState) => unknown }>()

const point = ref({ x: 0, y: 0, size: 0 })
provideContextMenuRootContext({ point, initialCursorPoint: null })

const ctx = useMenuRoot({
  kind: 'context-menu',
  props,
  onUpdateOpen: (open) => emit('update:open', open),
  onOpenChange: (open, details) => emit('openChange', open, details),
  onOpenChangeComplete: (open) => emit('openChangeComplete', open),
  onItemHighlighted: (item, details) => emit('itemHighlighted', item, details),
  anchor: () => {
    const { x, y, size } = point.value
    return { getBoundingClientRect: () => new DOMRect(x, y, size, size) }
  },
})

defineExpose<MenuRootActions>({
  close: () => ctx.setOpen(false, { reason: 'imperative-action', event: undefined }),
  unmount: () => ctx.unmount(),
})
</script>

<template>
  <slot :open="ctx.open.value" />
</template>
