<script setup lang="ts">
import { Select } from '@owuzan/vue-base'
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
      <Select.Positioner
        class="select-positioner"
        :align-item-with-trigger="false"
        :side-offset="6"
      >
        <Select.Popup class="select-popup">
          <Select.List class="select-list">
            <Select.Item v-for="item in languages" :key="item" :value="item" class="select-item">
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
