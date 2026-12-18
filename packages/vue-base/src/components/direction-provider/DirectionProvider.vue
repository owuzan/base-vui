<script setup lang="ts">
import { provideDirection, type TextDirection } from '../../internal/direction'

export interface DirectionProviderProps {
  /** Reading direction of the subtree. */
  direction?: TextDirection
}

export type DirectionProviderState = Record<string, never>

const props = withDefaults(defineProps<DirectionProviderProps>(), { direction: 'ltr' })

provideDirection(() => props.direction)
</script>

<template>
  <slot />
</template>
