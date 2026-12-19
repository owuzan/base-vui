<script setup lang="ts">
import { Autocomplete, ScrollArea } from 'base-vui-core'
import { PhCaretUpDown } from '@phosphor-icons/vue'

const timezones = [
  {
    value: 'Americas',
    items: ['New York', 'Chicago', 'Denver', 'Los Angeles', 'Toronto', 'São Paulo'],
  },
  {
    value: 'Europe',
    items: ['London', 'Lisbon', 'Paris', 'Berlin', 'Istanbul', 'Moscow'],
  },
  {
    value: 'Asia and Pacific',
    items: ['Dubai', 'Mumbai', 'Singapore', 'Tokyo', 'Seoul', 'Sydney'],
  },
]
</script>

<template>
  <Autocomplete.Root :items="timezones" open-on-input-click>
    <label class="field autocomplete-field">
      <span class="field-label">Time zone</span>
      <Autocomplete.InputGroup class="input-group autocomplete-input-group">
        <Autocomplete.Input class="input-group-control" placeholder="Search cities" />
        <Autocomplete.Trigger class="input-group-action" aria-label="Show time zones">
          <PhCaretUpDown :size="16" />
        </Autocomplete.Trigger>
      </Autocomplete.InputGroup>
    </label>
    <Autocomplete.Portal>
      <Autocomplete.Positioner class="positioner" :side-offset="6">
        <Autocomplete.Popup class="popup autocomplete-popup">
          <Autocomplete.Empty class="autocomplete-empty">No cities found.</Autocomplete.Empty>
          <ScrollArea.Root class="scroll-area autocomplete-scroll">
            <ScrollArea.Viewport class="scroll-area-viewport autocomplete-viewport">
              <Autocomplete.List v-slot="{ item: group, index }" class="autocomplete-list">
                <Autocomplete.Separator v-if="index > 0" class="popup-separator" />
                <Autocomplete.Group :items="group.items">
                  <Autocomplete.GroupLabel class="popup-group-label autocomplete-group-label">
                    {{ group.value }}
                  </Autocomplete.GroupLabel>
                  <Autocomplete.Collection v-slot="{ item: city }">
                    <Autocomplete.Item :value="city" class="popup-item">{{
                      city
                    }}</Autocomplete.Item>
                  </Autocomplete.Collection>
                </Autocomplete.Group>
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
