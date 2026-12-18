<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { useRovingFocus } from '../../internal/composite'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import {
  listCollection,
  provideNavigationMenuListContext,
  useNavigationMenuRootContext,
} from './context'

export type NavigationMenuListProps = PrimitiveProps

export interface NavigationMenuListState {
  open: boolean
}

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<NavigationMenuListProps>(), { as: 'ul' })
defineSlots<{ default?: (state: NavigationMenuListState) => unknown }>()

const attrs = useAttrs()
const root = useNavigationMenuRootContext('List')
const collection = listCollection.provideCollection()
const highlightedIndex = ref(-1)

const roving = useRovingFocus({
  items: () => collection.elements.value,
  highlightedIndex,
  orientation: () => root.orientation.value,
  loop: true,
})

provideNavigationMenuListContext({
  onItemFocus: (el) => {
    highlightedIndex.value = collection.elements.value.indexOf(el)
  },
})

function onKeydown(event: KeyboardEvent) {
  if (!collection.elements.value.includes(event.target as HTMLElement)) return
  roving.onKeydown(event)
}

const listProps = computed(() => mergeProps({ onKeydown }, attrs))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="listProps">
    <slot :open="root.open.value" />
  </Primitive>
</template>
