<script setup lang="ts">
import { Autocomplete, ScrollArea } from 'base-vui-core'
import { ref } from 'vue'

const commands = [
  'Open file',
  'Open recent',
  'Save',
  'Save as',
  'Close editor',
  'Toggle sidebar',
  'Toggle terminal',
  'Format document',
  'Go to line',
  'Go to symbol',
]
const command = ref('')
</script>

<template>
  <Autocomplete.Root v-model="command" :items="commands" auto-highlight>
    <label class="field autocomplete-field">
      <span class="field-label">Command</span>
      <Autocomplete.Input class="input" placeholder="Type, then press Enter" />
    </label>
    <Autocomplete.Portal>
      <Autocomplete.Positioner class="positioner" :side-offset="6">
        <Autocomplete.Popup class="popup autocomplete-popup">
          <Autocomplete.Empty class="autocomplete-empty">No matching commands.</Autocomplete.Empty>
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
  <p class="demo-readout">
    Value: <output data-testid="command">{{ command || 'empty' }}</output>
  </p>
</template>
