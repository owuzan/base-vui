import type { ComputedRef, Ref } from 'vue'
import { createCollection, type useRovingFocus } from '../../internal/composite'
import type { MenuOrientation, MenuRootContext } from '../menu/context'
import { createContext } from '../../internal/context'

export const {
  provideCollection: provideMenubarCollection,
  useCollectionItem: useMenubarCollectionItem,
} = createCollection('menubar-triggers')

export interface MenubarContext {
  element: Ref<HTMLElement | null>
  orientation: ComputedRef<MenuOrientation>
  modal: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  highlightedIndex: Ref<number>
  roving: ReturnType<typeof useRovingFocus>
  hasOpenMenu: ComputedRef<boolean>
  register: (menu: MenuRootContext) => () => void
  /** Closes the other open menus when `menu` opens. */
  onMenuOpen: (menu: MenuRootContext) => void
  /** Moves from an open menu to the adjacent one (ArrowLeft/ArrowRight inside a popup). */
  navigateFromMenu: (menu: MenuRootContext, step: 1 | -1, event: KeyboardEvent) => void
}

const MenubarContext = createContext<MenubarContext | null>('Menubar')
export const provideMenubarContext = MenubarContext.provide
export const useMenubarContext = MenubarContext.useOptional
