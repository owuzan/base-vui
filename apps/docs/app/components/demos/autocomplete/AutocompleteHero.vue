<script setup lang="ts">
import { Autocomplete, ScrollArea } from 'base-vui-core'

const tags = [
  'feature',
  'fix',
  'bug',
  'docs',
  'performance',
  'accessibility',
  'internal',
  'mobile',
  'component: autocomplete',
  'component: combobox',
  'component: dialog',
  'component: menu',
  'component: popover',
  'component: select',
  'component: tooltip',
]
</script>

<template>
  <Autocomplete.Root :items="tags">
    <label class="field autocomplete-field">
      <span class="field-label">Search tags</span>
      <Autocomplete.Input class="input" placeholder="e.g. feature" />
    </label>
    <Autocomplete.Portal>
      <Autocomplete.Positioner class="positioner" :side-offset="6">
        <Autocomplete.Popup class="popup autocomplete-popup">
          <Autocomplete.Empty class="autocomplete-empty">No tags found.</Autocomplete.Empty>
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
