<script setup lang="ts">
import { computed } from 'vue'
import { createChangeDetails, useControllableState } from '../../utils'
import { createFilter } from '../combobox/filter'
import {
  provideMenuFilterContext,
  type MenuFilterChangeDetails,
  type MenuFilterChangeReason,
} from './context'

export interface MenuFilterProviderProps {
  /** The filter query (controlled, use `v-model`). Reset to `''` once the menu finishes closing. */
  modelValue?: string
  /** The initial filter query (uncontrolled). */
  defaultValue?: string
  /** `true` highlights the first match while the query is not empty; `'always'` even when empty. */
  autoHighlight?: boolean | 'always'
  /** Matches an item's label against the trimmed query. `null` when rendering results yourself. */
  filter?: ((text: string, query: string) => boolean) | null
  /** Locale of the default `filter`. Defaults to the runtime locale. */
  locale?: Intl.LocalesArgument
}

export type MenuFilterProviderState = Record<string, never>

const props = withDefaults(defineProps<MenuFilterProviderProps>(), {
  modelValue: undefined,
  defaultValue: '',
  autoHighlight: false,
  filter: undefined,
  locale: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  valueChange: [value: string, details: MenuFilterChangeDetails]
}>()

defineSlots<{ default?: () => unknown }>()

const query = useControllableState({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (value) => emit('update:modelValue', value),
})

const PUNCTUATION = /[\p{P}\p{S}]/gu
const collator = computed(() => createFilter({ locale: props.locale }))
const defaultFilter = (text: string, value: string) =>
  collator.value.contains(text.replace(PUNCTUATION, ''), value.replace(PUNCTUATION, ''))

const matcher = computed(() => (props.filter === undefined ? defaultFilter : props.filter))

provideMenuFilterContext({
  query,
  active: computed(() => matcher.value !== null && query.value.trim() !== ''),
  matches: (text) => {
    const filter = matcher.value
    return !filter || filter(text.trim(), query.value.trim())
  },
  autoHighlight: computed(() => props.autoHighlight),
  setQuery: (value: string, reason: MenuFilterChangeReason, event: Event | undefined) => {
    if (value === query.value) return true
    const details = createChangeDetails(reason, event)
    emit('valueChange', value, details)
    if (details.isCanceled) return false
    query.value = value
    return true
  },
})
</script>

<template>
  <slot />
</template>
