<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { provideDrawerProviderContext, type DrawerVisualState } from './context'

const openCount = ref(0)
const active = computed(() => openCount.value > 0)
const visualState = shallowRef<DrawerVisualState>({ swipeProgress: 0, frontmostHeight: 0 })

const finite = (value: number) => (Number.isFinite(value) ? value : 0)

function setVisualState(next: Partial<DrawerVisualState>) {
  const current = visualState.value
  const swipeProgress =
    next.swipeProgress === undefined ? current.swipeProgress : finite(next.swipeProgress)
  const frontmostHeight =
    next.frontmostHeight === undefined ? current.frontmostHeight : finite(next.frontmostHeight)
  if (swipeProgress === current.swipeProgress && frontmostHeight === current.frontmostHeight) return
  visualState.value = { swipeProgress, frontmostHeight }
}

provideDrawerProviderContext({ openCount, active, visualState, setVisualState })
</script>

<template>
  <slot :active="active" />
</template>
