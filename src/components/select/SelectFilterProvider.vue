<script setup lang="ts">
import { provide } from 'vue'
import { useControllableState } from '../../utils'
import {
  SelectFilterProviderKey,
  type SelectFilterChangeEventDetails,
  type SelectFilterFunction,
} from './context'
import { createSelectFilter } from './useSelectFiltering'

export interface SelectFilterProviderProps {
  /** The filter query (controlled, `v-model`). Not the selected value of `Select.Root`. */
  modelValue?: string
  /** The initial filter query (uncontrolled). */
  defaultValue?: string
  /**
   * Matches an item's text (its `label` or rendered text) against the trimmed query. Defaults to
   * a locale-aware `contains` that ignores case, accents and punctuation. `null` turns filtering
   * off, for rendering filtered items yourself.
   */
  filter?: SelectFilterFunction | null
  /** Highlight the first match while filtering; `'always'` also when the query is empty. */
  autoHighlight?: boolean | 'always'
  /** Locale of the default `filter`. Defaults to the runtime locale. */
  locale?: Intl.LocalesArgument
}

export type SelectFilterProviderState = Record<string, never>

const props = withDefaults(defineProps<SelectFilterProviderProps>(), {
  modelValue: undefined,
  defaultValue: '',
  filter: undefined,
  autoHighlight: false,
  locale: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  valueChange: [value: string, details: SelectFilterChangeEventDetails]
}>()

defineSlots<{ default?: () => unknown }>()

const query = useControllableState({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (value) => emit('update:modelValue', value),
})

let localeFilter: { locale: Intl.LocalesArgument; fn: SelectFilterFunction } | null = null
function resolveFilter(): SelectFilterFunction | null | undefined {
  if (props.filter !== undefined || props.locale === undefined) return props.filter
  if (localeFilter?.locale !== props.locale) {
    const { contains } = createSelectFilter({ locale: props.locale })
    localeFilter = { locale: props.locale, fn: (text, q) => contains(text, q) }
  }
  return localeFilter.fn
}

provide(SelectFilterProviderKey, {
  query,
  setQuery: (value, details) => {
    emit('valueChange', value, details)
    if (details.isCanceled) return
    query.value = value
  },
  filter: resolveFilter,
  autoHighlight: () => props.autoHighlight,
})
</script>

<template>
  <slot />
</template>
