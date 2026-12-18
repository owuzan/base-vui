<script setup lang="ts">
import { computed, ref, shallowReactive, useAttrs } from 'vue'
import { useRovingFocus } from '../../internal/composite'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { dataAttrs, mergeProps } from '../../utils'
import type { MenuOrientation, MenuRootContext } from '../menu/context'
import { provideMenubarCollection, provideMenubarContext, type MenubarContext } from './context'

export interface MenubarProps extends PrimitiveProps {
  /** Whether the menus inside the menubar are modal. */
  modal?: boolean
  /** Whether the whole menubar ignores user interaction. */
  disabled?: boolean
  /** Orientation of the menubar, which controls the arrow keys used for navigation. */
  orientation?: MenuOrientation
  /** Whether keyboard focus loops back to the first trigger at the end. */
  loopFocus?: boolean
}

export interface MenubarState {
  orientation: MenuOrientation
  modal: boolean
  hasSubmenuOpen: boolean
}

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<MenubarProps>(), {
  as: 'div',
  modal: true,
  orientation: 'horizontal',
  loopFocus: true,
})
defineSlots<{ default?: (state: MenubarState) => unknown }>()

const attrs = useAttrs()
const { forwardRef, element } = useForwardElement()
const collection = provideMenubarCollection()
const highlightedIndex = ref(-1)
const menus = shallowReactive(new Set<MenuRootContext>())
const orientation = computed(() => props.orientation)

const roving = useRovingFocus({
  items: () => collection.elements.value,
  highlightedIndex,
  orientation,
  loop: () => props.loopFocus,
})

const hasOpenMenu = computed(() => [...menus].some((menu) => menu.open.value))

const findMenu = (trigger: HTMLElement | undefined) =>
  [...menus].find((menu) => menu.triggerEl.value === trigger)

const context: MenubarContext = {
  element,
  orientation,
  modal: computed(() => props.modal),
  disabled: computed(() => props.disabled),
  highlightedIndex,
  roving,
  hasOpenMenu,
  register: (menu) => {
    menus.add(menu)
    return () => menus.delete(menu)
  },
  onMenuOpen: (opened) => {
    for (const menu of menus) {
      if (menu !== opened && menu.open.value) {
        menu.setOpen(false, { reason: 'sibling-open', event: undefined })
      }
    }
  },
  navigateFromMenu: (menu, step, event) => {
    const triggers = collection.elements.value
    const current = menu.triggerEl.value ? triggers.indexOf(menu.triggerEl.value) : -1
    const next = roving.findIndex(current, step, props.loopFocus)
    if (next < 0 || next === current) return
    const target = findMenu(triggers[next])
    if (target) {
      highlightedIndex.value = next
      target.setOpen(true, { reason: 'list-navigation', event }, 'first')
    } else {
      menu.setOpen(false, { reason: 'list-navigation', event })
      roving.highlight(next)
    }
  },
}
provideMenubarContext(context)

function onKeydown(event: KeyboardEvent) {
  if (!collection.elements.value.includes(event.target as HTMLElement)) return
  roving.onKeydown(event)
}

const state = computed<MenubarState>(() => ({
  orientation: props.orientation,
  modal: props.modal,
  hasSubmenuOpen: hasOpenMenu.value,
}))

const rootProps = computed(() =>
  mergeProps(
    { role: 'menubar', 'aria-orientation': props.orientation, onKeydown },
    dataAttrs({
      orientation: props.orientation,
      modal: props.modal,
      hasSubmenuOpen: hasOpenMenu.value,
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
