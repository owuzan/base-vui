<script setup lang="ts">
import { Autocomplete, ScrollArea } from 'base-vui-core'

const languages = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Rust',
  'Go',
  'Kotlin',
  'Swift',
  'Ruby',
  'Elixir',
  'Haskell',
]
</script>

<template>
  <Autocomplete.Root :items="languages" mode="both">
    <label class="field autocomplete-field">
      <span class="field-label">Language</span>
      <Autocomplete.Input class="input" placeholder="e.g. TypeScript" />
    </label>
    <Autocomplete.Portal>
      <Autocomplete.Positioner class="positioner" :side-offset="6">
        <Autocomplete.Popup class="popup autocomplete-popup">
          <ScrollArea.Root class="scroll-area autocomplete-scroll">
            <ScrollArea.Viewport class="scroll-area-viewport autocomplete-viewport">
              <Autocomplete.List v-slot="{ item }" class="autocomplete-list">
                <Autocomplete.Item :value="item" class="popup-item">{{ item }}</Autocomplete.Item>
              </Autocomplete.List>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Autocomplete.Popup>
      </Autocomplete.Positioner>
    </Autocomplete.Portal>
  </Autocomplete.Root>
</template>
