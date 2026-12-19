<script setup lang="ts">
import { Popover } from 'base-vui-core'
import { PhKeyboard } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'

const shortcuts = [
  { label: 'Search', keys: ['Ctrl', 'K'] },
  { label: 'New project', keys: ['Ctrl', 'N'] },
  { label: 'Toggle sidebar', keys: ['Ctrl', 'B'] },
  { label: 'Go to settings', keys: ['G', 'S'] },
]

const popup = useTemplateRef('popup')
</script>

<template>
  <Popover.Root>
    <Popover.Trigger class="button">
      <PhKeyboard :size="16" />
      Shortcuts
    </Popover.Trigger>
    <Popover.Portal keep-mounted>
      <Popover.Positioner class="positioner" :side-offset="8">
        <Popover.Popup ref="popup" class="popup ssr-and-nuxt-shortcuts">
          <Popover.Title class="ssr-and-nuxt-shortcuts-title">Keyboard shortcuts</Popover.Title>
          <ul class="ssr-and-nuxt-shortcut-list">
            <li v-for="shortcut in shortcuts" :key="shortcut.label" class="ssr-and-nuxt-shortcut">
              <span>{{ shortcut.label }}</span>
              <span class="ssr-and-nuxt-shortcut-keys">
                <kbd v-for="key in shortcut.keys" :key class="kbd">{{ key }}</kbd>
              </span>
            </li>
          </ul>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
  <p class="demo-readout">
    Popup in the DOM:
    <output data-testid="popup-mounted">{{ popup ? 'yes, hidden until opened' : 'no' }}</output>
  </p>
</template>
