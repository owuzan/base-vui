<script setup lang="ts">
import { ScrollArea, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'

const groups = [
  { label: 'Fruits', items: ['Apple', 'Banana', 'Cherry'] },
  { label: 'Vegetables', items: ['Carrot', 'Leek', 'Spinach'] },
]
const outOfStock = ['Banana', 'Leek']
</script>

<template>
  <Select.Root>
    <Select.Trigger class="select-trigger" aria-label="Produce">
      <Select.Value class="select-value" placeholder="Pick produce" />
      <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Positioner class="positioner">
        <Select.Popup class="popup select-popup">
          <ScrollArea.Root class="popup-scroll">
            <Select.List as-child>
              <ScrollArea.Viewport class="popup-viewport">
                <template v-for="(group, index) in groups" :key="group.label">
                  <Select.Separator v-if="index > 0" class="popup-separator" />
                  <Select.Group>
                    <Select.GroupLabel class="popup-group-label">{{
                      group.label
                    }}</Select.GroupLabel>
                    <Select.Item
                      v-for="item in group.items"
                      :key="item"
                      :value="item"
                      :disabled="outOfStock.includes(item)"
                      class="popup-item"
                    >
                      <Select.ItemText>{{ item }}</Select.ItemText>
                      <Select.ItemIndicator class="popup-item-indicator">
                        <PhCheck :size="16" />
                      </Select.ItemIndicator>
                    </Select.Item>
                  </Select.Group>
                </template>
              </ScrollArea.Viewport>
            </Select.List>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>
</template>
