<script setup lang="ts">
import { computed, onMounted, ref, useAttrs } from 'vue'
import { Primitive, type PrimitiveProps } from '../../internal/primitive'
import { useTimeout } from '../../utils'
import { useAvatarRootContext, type ImageLoadingStatus } from './context'

export interface AvatarFallbackProps extends PrimitiveProps {
  /** How long to wait before showing the fallback, in milliseconds. */
  delay?: number
}

export interface AvatarFallbackState {
  imageLoadingStatus: ImageLoadingStatus
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<AvatarFallbackProps>(), { as: 'span', delay: 0 })

defineSlots<{ default?: (state: AvatarFallbackState) => unknown }>()

const attrs = useAttrs()
const root = useAvatarRootContext('Fallback')
const delayPassed = ref(!props.delay)
const timeout = useTimeout()

onMounted(() => {
  if (props.delay) timeout.start(props.delay, () => (delayPassed.value = true))
})

const visible = computed(() => root.imageLoadingStatus.value !== 'loaded' && delayPassed.value)
const state = computed<AvatarFallbackState>(() => ({
  imageLoadingStatus: root.imageLoadingStatus.value,
}))
</script>

<template>
  <Primitive v-if="visible" :as="as" :as-child="asChild" v-bind="attrs">
    <slot v-bind="state" />
  </Primitive>
</template>
