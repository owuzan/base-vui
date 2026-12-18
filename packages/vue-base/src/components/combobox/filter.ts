import { computed, toRaw, toValue, type MaybeRefOrGetter } from 'vue'

export type ItemToString<Item = unknown> = (item: Item) => string

export type ComboboxFilterFn<Item = unknown> = (
  item: Item,
  query: string,
  itemToString?: ItemToString<Item>,
) => boolean

export interface ComboboxFilter {
  /** Returns whether the item matches the query anywhere. */
  contains: ComboboxFilterFn
  /** Returns whether the item starts with the query. */
  startsWith: ComboboxFilterFn
  /** Returns whether the item ends with the query. */
  endsWith: ComboboxFilterFn
}

export interface ComboboxFilterOptions extends Intl.CollatorOptions {
  /** Locale used for string comparison. Defaults to the runtime locale. */
  locale?: Intl.LocalesArgument
  /** Whether the combobox selects multiple values. */
  multiple?: boolean
  /** Current selected value: every item stays visible while the query equals its label. */
  value?: unknown
}

export type ComboboxPrimitiveValue = string | number | bigint | boolean

export interface CreateComboboxItemsOptions<
  Item,
  Value extends ComboboxPrimitiveValue = ComboboxPrimitiveValue,
> {
  /** Projects an item to the primitive value that identifies it (its selection value). */
  getValue: (item: Item) => Value
  /** Projects an item to the label shown in the input and matched against the query. */
  getLabel: (item: Item) => string
}

declare const itemCollectionBrand: unique symbol

/** Opaque collection created by `createItems()`, passed to the Root `items` prop. */
export interface ComboboxItemCollection<
  Item = unknown,
  Value extends ComboboxPrimitiveValue = ComboboxPrimitiveValue,
> {
  readonly [itemCollectionBrand]?: [Item, Value]
}

export interface ItemCollectionInternals {
  data: readonly unknown[]
  getValue: (item: unknown) => unknown
  getLabel: (item: unknown) => string
  findByValue: (value: unknown) => unknown
}

const collections = new WeakMap<object, ItemCollectionInternals>()

function flatten(items: readonly unknown[]): unknown[] {
  return isGroupedItems(items) ? items.flatMap((group) => group.items) : [...items]
}

/**
 * Creates a collection for the Root `items` prop: selection uses `getValue(item)` while the list
 * still renders, and the filter still receives, the source items. Values are derived on first use.
 */
export function createItems<Item, Value extends ComboboxPrimitiveValue = ComboboxPrimitiveValue>(
  data: readonly Item[] | readonly ComboboxGroup<Item>[] | undefined,
  options: CreateComboboxItemsOptions<Item, Value>,
): ComboboxItemCollection<Item, Value> {
  const collection = Object.freeze({}) as ComboboxItemCollection<Item, Value>
  let byValue: Map<unknown, unknown> | undefined
  const getValue = options.getValue as (item: unknown) => unknown
  collections.set(collection, {
    data: data ?? [],
    getValue,
    getLabel: options.getLabel as (item: unknown) => string,
    findByValue(value) {
      byValue ??= new Map(flatten(data ?? []).map((item) => [getValue(item), item]))
      return byValue.get(value)
    },
  })
  return collection
}

export function getItemCollection(items: unknown): ItemCollectionInternals | undefined {
  return typeof items === 'object' && items !== null ? collections.get(toRaw(items)) : undefined
}

export function flattenItems(items: readonly unknown[]): unknown[] {
  return flatten(items)
}

export interface ComboboxGroup<Item = unknown> {
  value?: unknown
  items: Item[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** `{ value, label }` objects use `label`, other objects use `value`, primitives are stringified. */
export function defaultItemToStringLabel(item: unknown): string {
  if (item == null) return ''
  if (isRecord(item)) {
    if ('label' in item && item.label != null) return String(item.label)
    if ('value' in item && item.value != null) return String(item.value)
  }
  return String(item)
}

/** `{ value, label }` objects use `value`, primitives are stringified. */
export function defaultItemToStringValue(item: unknown): string {
  if (item == null) return ''
  if (isRecord(item) && 'value' in item && item.value != null) return String(item.value)
  return String(item)
}

export function isGroupedItems(items: readonly unknown[]): items is ComboboxGroup[] {
  const first = items[0]
  return isRecord(first) && Array.isArray(first.items)
}

export function createFilter(options: ComboboxFilterOptions = {}): ComboboxFilter {
  const { locale, multiple, value, ...collatorOptions } = options
  const collator = new Intl.Collator(locale as string | string[] | undefined, {
    usage: 'search',
    sensitivity: 'base',
    ignorePunctuation: false,
    ...collatorOptions,
  })
  const normalize = (value: string) => value.normalize('NFC')
  const text = (item: unknown, itemToString?: ItemToString) =>
    normalize(itemToString ? itemToString(item) : defaultItemToStringLabel(item))

  const equalAt = (source: string, query: string, start: number) =>
    collator.compare(source.slice(start, start + query.length), query) === 0

  const matchesSelection = (query: string, itemToString?: ItemToString) =>
    !multiple && value != null && normalize(query) === text(value, itemToString)

  return {
    contains(item, query, itemToString) {
      const q = normalize(query)
      if (!q || matchesSelection(query, itemToString)) return true
      const source = text(item, itemToString)
      for (let i = 0; i + q.length <= source.length; i++) if (equalAt(source, q, i)) return true
      return false
    },
    startsWith(item, query, itemToString) {
      const q = normalize(query)
      if (!q || matchesSelection(query, itemToString)) return true
      const source = text(item, itemToString)
      return source.length >= q.length && equalAt(source, q, 0)
    },
    endsWith(item, query, itemToString) {
      const q = normalize(query)
      if (!q || matchesSelection(query, itemToString)) return true
      const source = text(item, itemToString)
      return source.length >= q.length && equalAt(source, q, source.length - q.length)
    },
  }
}

/** Collator based `contains` / `startsWith` / `endsWith` matchers (Base UI `useFilter`). */
export function useFilter(options: MaybeRefOrGetter<ComboboxFilterOptions> = {}): ComboboxFilter {
  const filter = computed(() => createFilter(toValue(options)))
  return {
    contains: (item, query, itemToString) => filter.value.contains(item, query, itemToString),
    startsWith: (item, query, itemToString) => filter.value.startsWith(item, query, itemToString),
    endsWith: (item, query, itemToString) => filter.value.endsWith(item, query, itemToString),
  }
}
