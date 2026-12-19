<script setup lang="ts">
import { Combobox, ScrollArea } from 'base-vui-core'
import { PhCaretUpDown, PhCheck, PhX } from '@phosphor-icons/vue'

const fruits = [
  'Apple',
  'Apricot',
  'Banana',
  'Blueberry',
  'Cherry',
  'Coconut',
  'Grape',
  'Kiwi',
  'Lemon',
  'Lime',
  'Mango',
  'Orange',
  'Papaya',
  'Peach',
  'Pear',
  'Pineapple',
  'Plum',
  'Raspberry',
  'Strawberry',
  'Watermelon',
]
</script>

<template>
  <Combobox.Root :items="fruits">
    <div class="combobox-field">
      <Combobox.Label class="field-label">Choose a fruit</Combobox.Label>
      <Combobox.InputGroup class="input-group">
        <Combobox.Input class="input-group-control" placeholder="e.g. Apple" />
        <Combobox.Clear class="input-group-action" aria-label="Clear selection">
          <PhX :size="14" />
        </Combobox.Clear>
        <Combobox.Trigger class="input-group-action" aria-label="Show fruits">
          <PhCaretUpDown :size="16" />
        </Combobox.Trigger>
      </Combobox.InputGroup>
    </div>
    <Combobox.Portal>
      <Combobox.Positioner class="positioner" :side-offset="4">
        <Combobox.Popup class="popup combobox-popup">
          <Combobox.Empty class="combobox-empty">No fruits found.</Combobox.Empty>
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
</template>
