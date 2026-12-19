<script setup lang="ts">
import { Listbox } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const labels = [
  { id: 'bug', name: 'Bug', color: 'danger' },
  { id: 'feature', name: 'Feature', color: 'info' },
  { id: 'docs', name: 'Documentation', color: 'success' },
  { id: 'performance', name: 'Performance', color: 'warning' },
  { id: 'security', name: 'Security', color: 'danger' },
  { id: 'good-first-issue', name: 'Good first issue', color: 'success' },
]
const selected = ref<string[]>(['bug', 'performance'])
</script>

<template>
  <Listbox.Root v-model="selected" multiple>
    <div class="listbox">
      <Listbox.Label class="listbox-label">Labels</Listbox.Label>
      <Listbox.List class="listbox-list">
        <Listbox.Item
          v-for="label in labels"
          :key="label.id"
          :value="label.id"
          class="listbox-item listbox-check-item"
        >
          <span class="listbox-checkbox">
            <Listbox.ItemIndicator class="listbox-checkbox-indicator">
              <PhCheck :size="12" weight="bold" />
            </Listbox.ItemIndicator>
          </span>
          <span class="listbox-dot" :data-color="label.color" />
          <span class="listbox-item-title">{{ label.name }}</span>
        </Listbox.Item>
      </Listbox.List>
    </div>
  </Listbox.Root>
  <p class="demo-readout">
    <output data-testid="labels-count">{{ selected.length }}</output>
    {{ selected.length === 1 ? 'label' : 'labels' }} selected
  </p>
</template>
