<script setup lang="ts">
import { ScrollArea, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const languages = ['TypeScript', 'Rust', 'Go', 'Python', 'Elixir']
const selected = ref<string[]>(['TypeScript'])
</script>

<template>
  <Select.Root v-model="selected" multiple>
    <Select.Trigger class="select-trigger" aria-label="Languages">
      <Select.Value v-slot="{ label }" class="select-value">
        {{ label || 'No languages' }}
      </Select.Value>
      <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Positioner class="positioner">
        <Select.Popup class="popup select-popup">
          <ScrollArea.Root class="popup-scroll">
            <Select.List as-child>
              <ScrollArea.Viewport class="popup-viewport">
                <Select.Item v-for="item in languages" :key="item" :value="item" class="popup-item">
                  <Select.ItemText>{{ item }}</Select.ItemText>
                  <Select.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Select.ItemIndicator>
                </Select.Item>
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
