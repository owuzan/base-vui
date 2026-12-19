<script setup lang="ts">
import { Toggle, Tooltip } from 'base-vui-core'
import { PhTextB, PhTextItalic, PhTextUnderline } from '@phosphor-icons/vue'

const formats = [
  { label: 'Bold', shortcut: '⌘B', icon: PhTextB },
  { label: 'Italic', shortcut: '⌘I', icon: PhTextItalic },
  { label: 'Underline', shortcut: '⌘U', icon: PhTextUnderline },
]
</script>

<template>
  <Tooltip.Provider>
    <div class="tooltip-toolbar" role="group" aria-label="Text formatting">
      <Tooltip.Root v-for="format in formats" :key="format.label">
        <Tooltip.Trigger as-child>
          <Toggle
            class="button tooltip-toggle"
            data-variant="ghost"
            data-shape="square"
            :aria-label="format.label"
          >
            <component :is="format.icon" :size="16" weight="bold" />
          </Toggle>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner class="positioner" :side-offset="8">
            <Tooltip.Popup class="tooltip-popup">
              <Tooltip.Arrow class="tooltip-arrow" />
              {{ format.label }}
              <span class="tooltip-shortcut">{{ format.shortcut }}</span>
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  </Tooltip.Provider>
</template>
