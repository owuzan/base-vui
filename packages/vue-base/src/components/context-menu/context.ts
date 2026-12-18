import { type Ref } from 'vue'
import { createContext } from '../../internal/context'

export interface ContextMenuRootContext {
  /** Viewport rect (pointer position, 10 px square for touch) the menu is anchored to. */
  point: Ref<{ x: number; y: number; size: number }>
  /** Where the opening gesture happened; a release on an item at this point does not activate it. */
  initialCursorPoint: { x: number; y: number } | null
}

const RootContext = createContext<ContextMenuRootContext>('ContextMenu')
export const provideContextMenuRootContext = RootContext.provide
export const useContextMenuRootContext = RootContext.use
export const useOptionalContextMenuRootContext = RootContext.useOptional
