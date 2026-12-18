<script setup lang="ts">
import { PhMoon, PhSun } from '@phosphor-icons/vue'

function toggle() {
  const root = document.documentElement
  const next = root.dataset.mode === 'dark' ? 'light' : 'dark'
  root.dataset.mode = next
  try {
    localStorage.setItem('theme', next)
  } catch {
    return
  }
}
</script>

<template>
  <button
    type="button"
    class="button theme-toggle"
    data-variant="ghost"
    data-shape="square"
    aria-label="Toggle color theme"
    @click="toggle"
  >
    <PhSun class="theme-toggle-light" :size="18" />
    <PhMoon class="theme-toggle-dark" :size="18" />
  </button>
</template>
