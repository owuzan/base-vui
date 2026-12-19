<script setup lang="ts">
import { PhDesktop, PhMoon, PhSun } from '@phosphor-icons/vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { THEME_KEY, type ThemePreference } from '~/utils/theme'

const order: ThemePreference[] = ['light', 'dark', 'system']
const preference = ref<ThemePreference>('system')
const next = computed(() => order[(order.indexOf(preference.value) + 1) % order.length]!)
const label = computed(() => `Color theme: ${preference.value}. Switch to ${next.value}`)

let media: MediaQueryList | undefined

function apply() {
  const root = document.documentElement
  const dark = preference.value === 'system' ? !!media?.matches : preference.value === 'dark'
  root.dataset.theme = preference.value
  root.dataset.mode = dark ? 'dark' : 'light'
}

function cycle() {
  preference.value = next.value
  apply()
  try {
    if (preference.value === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, preference.value)
  } catch {
    return
  }
}

onMounted(() => {
  media = matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', apply)
  preference.value = (document.documentElement.dataset.theme as ThemePreference) ?? 'system'
})

onBeforeUnmount(() => media?.removeEventListener('change', apply))
</script>

<template>
  <button
    type="button"
    class="button theme-toggle"
    data-variant="ghost"
    data-shape="square"
    :aria-label="label"
    :title="label"
    @click="cycle"
  >
    <PhSun class="theme-icon" data-for="light" :size="18" />
    <PhMoon class="theme-icon" data-for="dark" :size="18" />
    <PhDesktop class="theme-icon" data-for="system" :size="18" />
  </button>
</template>
