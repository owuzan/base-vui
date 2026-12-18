<script setup lang="ts">
import { Select } from '@owuzan/vue-base'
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
      <Select.Positioner
        class="select-positioner"
        :align-item-with-trigger="false"
        :side-offset="6"
      >
        <Select.Popup class="select-popup">
          <Select.List class="select-list">
            <template v-for="(group, index) in groups" :key="group.label">
              <Select.Separator v-if="index > 0" class="select-separator" />
              <Select.Group>
                <Select.GroupLabel class="select-group-label">{{ group.label }}</Select.GroupLabel>
                <Select.Item
                  v-for="item in group.items"
                  :key="item"
                  :value="item"
                  :disabled="outOfStock.includes(item)"
                  class="select-item"
                >
                  <Select.ItemText>{{ item }}</Select.ItemText>
                  <Select.ItemIndicator class="select-item-indicator">
                    <PhCheck :size="16" />
                  </Select.ItemIndicator>
                </Select.Item>
              </Select.Group>
            </template>
          </Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>
</template>
