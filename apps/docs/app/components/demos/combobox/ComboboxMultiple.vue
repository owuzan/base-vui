<script setup lang="ts">
import { Combobox, ScrollArea } from 'base-vui-core'
import { PhCheck, PhX } from '@phosphor-icons/vue'
import { ref } from 'vue'

const languages = [
  'C',
  'C#',
  'C++',
  'Elixir',
  'Go',
  'Haskell',
  'Java',
  'JavaScript',
  'Kotlin',
  'Lua',
  'PHP',
  'Python',
  'Ruby',
  'Rust',
  'Swift',
  'TypeScript',
  'Zig',
]
const selected = ref<string[]>(['TypeScript', 'Rust'])
</script>

<template>
  <Combobox.Root v-model="selected" :items="languages" multiple>
    <div class="combobox-field">
      <Combobox.Label class="field-label">Languages</Combobox.Label>
      <Combobox.Chips class="combobox-chips">
        <Combobox.Value v-slot="{ value }">
          <Combobox.Chip v-for="language in value" :key="language" class="combobox-chip">
            {{ language }}
            <Combobox.ChipRemove class="combobox-chip-remove" :aria-label="`Remove ${language}`">
              <PhX :size="12" />
            </Combobox.ChipRemove>
          </Combobox.Chip>
        </Combobox.Value>
        <Combobox.Input class="combobox-input" placeholder="Add a language" />
      </Combobox.Chips>
    </div>
    <Combobox.Portal>
      <Combobox.Positioner class="positioner" :side-offset="4">
        <Combobox.Popup class="popup combobox-popup">
          <Combobox.Empty class="combobox-empty">No languages found.</Combobox.Empty>
          <ScrollArea.Root class="scroll-area combobox-scroll">
            <ScrollArea.Viewport class="scroll-area-viewport combobox-viewport">
              <Combobox.List v-slot="{ item }" class="combobox-list">
                <Combobox.Item :value="item" class="popup-item">
                  {{ item }}
                  <Combobox.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              </Combobox.List>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>
  <p class="demo-readout">
    Value: <output data-testid="languages">{{ selected.join(', ') || 'none' }}</output>
  </p>
</template>
