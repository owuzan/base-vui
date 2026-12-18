import {
  computed,
  inject,
  onScopeDispose,
  provide,
  shallowReactive,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from 'vue'
import { useClientOnlyReady } from '../../utils/ssr'

export interface CollectionItem<T> {
  element: HTMLElement
  data: T
}

export interface Collection<T> {
  /** Registered items with a mounted element, sorted in DOM order. */
  items: ComputedRef<CollectionItem<T>[]>
  elements: ComputedRef<HTMLElement[]>
}

interface Entry<T> {
  element: Ref<HTMLElement | null | undefined>
  data: () => T
}

function sortByDomOrder<T>(items: CollectionItem<T>[]) {
  return items.sort((a, b) => {
    const position = a.element.compareDocumentPosition(b.element)
    if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1
    if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1
    return 0
  })
}

/** Typed item registry with live indexes; each call has its own key so nested ones never mix. */
export function createCollection<T = undefined>(name: string) {
  const key: InjectionKey<{ entries: Set<Entry<T>>; collection: Collection<T> }> = Symbol(name)

  function provideCollection(): Collection<T> {
    const entries = shallowReactive(new Set<Entry<T>>())
    // While hydrating, items register one by one; keep indexes at -1 (as on the server) until mount.
    const ready = useClientOnlyReady()
    const items = computed(() =>
      !ready.value
        ? []
        : sortByDomOrder(
            [...entries]
              .filter((entry) => !!entry.element.value)
              .map((entry) => ({
                element: entry.element.value as HTMLElement,
                data: entry.data(),
              })),
          ),
    )
    const collection: Collection<T> = {
      items,
      elements: computed(() => items.value.map((item) => item.element)),
    }
    provide(key, { entries, collection })
    return collection
  }

  function injectCollection(): Collection<T> | undefined {
    return inject(key, undefined)?.collection
  }

  function useCollectionItem(element: Ref<HTMLElement | null | undefined>, data: () => T) {
    const context = inject(key, undefined)
    if (!context) {
      return { index: computed(() => -1), collection: undefined }
    }
    const entry: Entry<T> = { element, data }
    context.entries.add(entry)
    onScopeDispose(() => context.entries.delete(entry))
    const index = computed(() =>
      context.collection.elements.value.indexOf(element.value as HTMLElement),
    )
    return { index, collection: context.collection }
  }

  return { provideCollection, injectCollection, useCollectionItem }
}
