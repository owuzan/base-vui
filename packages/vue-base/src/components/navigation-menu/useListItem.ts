import type { ShallowRef } from 'vue'
import { listCollection, useNavigationMenuListContext } from './context'

/** Registers a trigger or link with the enclosing List for arrow-key navigation. */
export function useListItem(element: ShallowRef<HTMLElement | null>) {
  const list = useNavigationMenuListContext()
  listCollection.useCollectionItem(element, () => undefined)
  return {
    onFocus: () => {
      if (list && element.value) list.onItemFocus(element.value)
    },
  }
}
