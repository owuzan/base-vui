<script setup lang="ts">
import { Select } from '@owuzan/vue-base'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const fruits = ['Apple', 'Banana', 'Cherry', 'Grape', 'Mango']
const fruit = ref('Apple')
</script>

<template>
  <Select.Root v-model="fruit">
    <Select.Trigger class="select-trigger" aria-label="Fruit">
      <Select.Value class="select-value" />
      <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Positioner class="select-positioner">
        <Select.Popup class="select-popup">
          <Select.List class="select-list">
            <Select.Item v-for="item in fruits" :key="item" :value="item" class="select-item">
              <Select.ItemText>{{ item }}</Select.ItemText>
              <Select.ItemIndicator class="select-item-indicator">
                <PhCheck :size="16" />
              </Select.ItemIndicator>
            </Select.Item>
          </Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>
</template>
