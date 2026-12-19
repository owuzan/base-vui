<script setup lang="ts">
import { Combobox, ScrollArea } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'

const timezones = [
  { value: 'Americas', items: ['Los Angeles', 'Mexico City', 'New York', 'São Paulo', 'Toronto'] },
  { value: 'Europe', items: ['Berlin', 'Istanbul', 'Lisbon', 'London', 'Paris'] },
  { value: 'Asia', items: ['Dubai', 'Mumbai', 'Seoul', 'Singapore', 'Tokyo'] },
  { value: 'Oceania', items: ['Auckland', 'Perth', 'Sydney'] },
]
</script>

<template>
  <Combobox.Root :items="timezones" auto-highlight>
    <div class="combobox-field">
      <Combobox.Label class="field-label">Time zone</Combobox.Label>
      <Combobox.InputGroup class="input-group">
        <Combobox.Input class="input-group-control" placeholder="Search cities" />
        <Combobox.Trigger class="input-group-action" aria-label="Show time zones">
          <PhCaretUpDown :size="16" />
        </Combobox.Trigger>
      </Combobox.InputGroup>
    </div>
    <Combobox.Portal>
      <Combobox.Positioner class="positioner" :side-offset="4">
        <Combobox.Popup class="popup combobox-popup">
          <Combobox.Empty class="combobox-empty">No cities found.</Combobox.Empty>
          <ScrollArea.Root class="scroll-area combobox-scroll">
            <ScrollArea.Viewport class="scroll-area-viewport combobox-viewport">
              <Combobox.List v-slot="{ item: group, index }" class="combobox-list">
                <Combobox.Separator v-if="index > 0" class="popup-separator" />
                <Combobox.Group :items="group.items">
                  <Combobox.GroupLabel class="popup-group-label">
                    {{ group.value }}
                  </Combobox.GroupLabel>
                  <Combobox.Collection v-slot="{ item }">
                    <Combobox.Item :value="item" class="popup-item">
                      {{ item }}
                      <Combobox.ItemIndicator class="popup-item-indicator">
                        <PhCheck :size="16" />
                      </Combobox.ItemIndicator>
                    </Combobox.Item>
                  </Combobox.Collection>
                </Combobox.Group>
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
