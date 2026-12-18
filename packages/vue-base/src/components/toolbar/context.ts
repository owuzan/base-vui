import { computed, type ComputedRef, type Ref } from 'vue'
import { createCollection, type useRovingFocus } from '../../internal/composite'
import { createContext } from '../../internal/context'

export type ToolbarOrientation = 'horizontal' | 'vertical'

export interface ToolbarRootItemMetadata {
  disabled: boolean
  focusableWhenDisabled: boolean
}

export const toolbarCollection = createCollection<ToolbarRootItemMetadata>('toolbar')

export interface ToolbarRootContext {
  orientation: ComputedRef<ToolbarOrientation>
  disabled: ComputedRef<boolean>
  roving: ReturnType<typeof useRovingFocus>
}

export interface ToolbarGroupContext {
  disabled: ComputedRef<boolean>
}

const RootContext = createContext<ToolbarRootContext>('Toolbar')
const GroupContext = createContext<ToolbarGroupContext>('Toolbar', 'Group')
export const provideToolbarRootContext = RootContext.provide

export const useToolbarRootContext = RootContext.use
export const useOptionalToolbarRootContext = RootContext.useOptional

export const provideToolbarGroupContext = GroupContext.provide

export const useToolbarGroupContext = GroupContext.useOptional

/** Disabled state inherited from the toolbar and the nearest group, combined with the part's own. */
export function useToolbarDisabled(part: string, own: () => boolean | undefined) {
  const root = useToolbarRootContext(part)
  const group = useToolbarGroupContext()
  return computed(() => !!own() || root.disabled.value || !!group?.disabled.value)
}

/** Registers a part as a roving-focus item of the toolbar. */
export function useToolbarItem(
  part: string,
  element: Ref<HTMLElement | null>,
  metadata: () => ToolbarRootItemMetadata,
) {
  const root = useToolbarRootContext(part)
  const { index } = toolbarCollection.useCollectionItem(element, metadata)
  return {
    root,
    index,
    tabindex: computed(() => root.roving.getTabIndex(index.value)),
    onFocus: () => root.roving.highlight(index.value, { focus: false }),
  }
}
