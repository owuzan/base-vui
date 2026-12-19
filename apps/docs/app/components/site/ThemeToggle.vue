<script setup lang="ts">
import { PhCheck, PhDesktop, PhMoon, PhSun } from '@phosphor-icons/vue'
import { Menu } from 'base-vui-core'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { THEME_KEY, type ThemePreference } from '~/utils/theme'

const options = [
  { value: 'light', label: 'Light', icon: PhSun },
  { value: 'dark', label: 'Dark', icon: PhMoon },
  { value: 'system', label: 'System', icon: PhDesktop },
] as const

const preference = ref<ThemePreference>('system')
const label = computed(() => `Color theme: ${preference.value}`)

let media: MediaQueryList | undefined

function apply() {
  const root = document.documentElement
  const dark = preference.value === 'system' ? !!media?.matches : preference.value === 'dark'
  root.dataset.theme = preference.value
  root.dataset.mode = dark ? 'dark' : 'light'
}

function choose(value: unknown) {
  preference.value = value as ThemePreference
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
  <Menu.Root :modal="false">
    <Menu.Trigger
      class="button theme-toggle"
      data-variant="ghost"
      data-shape="square"
      :aria-label="label"
      :title="label"
    >
      <PhSun class="theme-icon" data-for="light" :size="18" />
      <PhMoon class="theme-icon" data-for="dark" :size="18" />
      <PhDesktop class="theme-icon" data-for="system" :size="18" />
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" align="end" :side-offset="6">
        <Menu.Popup class="popup theme-menu">
          <Menu.RadioGroup
            :model-value="preference"
            aria-label="Color theme"
            @update:model-value="choose"
          >
            <Menu.RadioItem
              v-for="option in options"
              :key="option.value"
              :value="option.value"
              class="popup-item theme-menu-item"
              close-on-click
            >
              <component :is="option.icon" class="popup-item-icon" :size="16" />
              <span class="theme-menu-label">{{ option.label }}</span>
              <Menu.RadioItemIndicator class="popup-item-indicator theme-menu-indicator">
                <PhCheck :size="14" weight="bold" />
              </Menu.RadioItemIndicator>
            </Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
</template>
