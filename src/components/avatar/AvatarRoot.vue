<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { provideAvatarRootContext, type ImageLoadingStatus } from './context'

export type AvatarRootProps = PrimitiveProps

export interface AvatarRootState {
  imageLoadingStatus: ImageLoadingStatus
}

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<AvatarRootProps>(), { as: 'span' })

defineSlots<{ default?: (state: AvatarRootState) => unknown }>()

const attrs = useAttrs()
const imageLoadingStatus = ref<ImageLoadingStatus>('idle')
provideAvatarRootContext({ imageLoadingStatus })

const state = computed<AvatarRootState>(() => ({ imageLoadingStatus: imageLoadingStatus.value }))
</script>

<template>
  <Primitive :as="as" :as-child="asChild" v-bind="attrs">
    <slot v-bind="state" />
  </Primitive>
</template>
