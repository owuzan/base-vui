<script setup lang="ts">
import { computed, onScopeDispose, useAttrs } from 'vue'
import { Primitive, useForwardElement, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useScrollAreaContext, type ScrollAreaState } from './context'

export type ScrollAreaContentProps = PrimitiveProps

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ScrollAreaContentProps>(), { as: 'div' })
defineSlots<{ default?: (state: ScrollAreaState) => unknown }>()

const attrs = useAttrs()
const ctx = useScrollAreaContext('Content')
const { forwardRef, element } = useForwardElement(ctx.contentEl)

onScopeDispose(() => {
  if (ctx.contentEl.value === element.value) ctx.contentEl.value = null
})

const contentProps = computed(() =>
  mergeProps(
    {
      role: 'presentation',
      class: 'base-ui-scroll-area-content',
      style: { minWidth: 'fit-content' },
    },
    ctx.stateAttrs.value,
    attrs,
  ),
)
</script>

<template>
  <Primitive :ref="forwardRef" :as="as" :as-child="asChild" v-bind="contentProps">
    <slot v-bind="ctx.state.value" />
  </Primitive>
</template>
