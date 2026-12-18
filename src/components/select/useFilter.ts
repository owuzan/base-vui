import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import type { ComboboxFilter } from '../combobox/filter'
import { createSelectFilter } from './useSelectFiltering'

export type SelectFilter = ComboboxFilter

export interface SelectFilterOptions {
  /** Locale used for string comparison. Defaults to the runtime locale. */
  locale?: Intl.LocalesArgument
}

/**
 * Locale-aware `contains` / `startsWith` / `endsWith` matchers ignoring case, accents and
 * punctuation, the same comparison `Select.FilterProvider` uses by default.
 */
export function useFilter(options: MaybeRefOrGetter<SelectFilterOptions> = {}): SelectFilter {
  const filter = computed(() => createSelectFilter(toValue(options)))
  return {
    contains: (item, query, itemToString) => filter.value.contains(item, query, itemToString),
    startsWith: (item, query, itemToString) => filter.value.startsWith(item, query, itemToString),
    endsWith: (item, query, itemToString) => filter.value.endsWith(item, query, itemToString),
  }
}
