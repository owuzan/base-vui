<script setup lang="ts">
import { Tabs, Tooltip } from 'base-vui-core'
import { PhCalendarBlank, PhKanban, PhListBullets, PhSquaresFour } from '@phosphor-icons/vue'

const views = [
  { value: 'list', label: 'List', icon: PhListBullets },
  { value: 'grid', label: 'Grid', icon: PhSquaresFour },
  { value: 'board', label: 'Board', icon: PhKanban },
  { value: 'calendar', label: 'Calendar', icon: PhCalendarBlank },
]
</script>

<template>
  <Tooltip.Provider>
    <Tabs.Root default-value="list" class="tabs-card">
      <Tabs.List class="tabs-list tabs-icon-list" data-variant="segmented" aria-label="View">
        <Tooltip.Root v-for="view in views" :key="view.value">
          <Tooltip.Trigger as-child>
            <Tabs.Tab :value="view.value" class="tab tabs-icon-tab" :aria-label="view.label">
              <component :is="view.icon" :size="16" />
            </Tabs.Tab>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner class="positioner" :side-offset="8">
              <Tooltip.Popup class="tooltip-popup">{{ view.label }}</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
        <Tabs.Indicator class="tabs-indicator" />
      </Tabs.List>
      <Tabs.Panel v-for="view in views" :key="view.value" :value="view.value" class="tabs-panel">
        <p class="tabs-text">12 open tasks, shown as a {{ view.label.toLowerCase() }}.</p>
      </Tabs.Panel>
    </Tabs.Root>
  </Tooltip.Provider>
</template>
