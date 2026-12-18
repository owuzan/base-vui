<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { mergeProps } from '../../utils'
import { useScrollAreaContext } from './context'

export type ScrollAreaCornerProps = PrimitiveProps

export type ScrollAreaCornerState = Record<string, never>

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<ScrollAreaCornerProps>(), { as: 'div' })

const attrs = useAttrs()
const ctx = useScrollAreaContext('Corner')
const visible = computed(() => ctx.cornerSize.width > 0 && ctx.cornerSize.height > 0)

const cornerProps = computed(() =>
  mergeProps(
    {
      style: {
        position: 'absolute',
        bottom: 0,
        insetInlineEnd: 0,
        width: `${ctx.cornerSize.width}px`,
        height: `${ctx.cornerSize.height}px`,
      },
    },
    attrs,
  ),
)
</script>

<template>
  <Primitive v-if="visible" :as="as" :as-child="asChild" v-bind="cornerProps"><slot /></Primitive>
</template>
