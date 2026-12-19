<script setup lang="ts">
import { Toggle, ToggleGroup, type ToggleGroupChangeEventDetails } from 'base-vui-core'
import { PhFileText, PhGridFour, PhListBullets } from '@phosphor-icons/vue'
import { ref } from 'vue'

const files = [
  { name: 'Q3 roadmap.pdf', size: '2.4 MB' },
  { name: 'Brand guidelines.fig', size: '18 MB' },
  { name: 'Onboarding checklist.md', size: '6 KB' },
  { name: 'Customer interviews.docx', size: '420 KB' },
]

const view = ref(['list'])

function keepOnePressed(value: string[], details: ToggleGroupChangeEventDetails) {
  if (!value.length) details.cancel()
}
</script>

<template>
  <div class="toggle-group-stack">
    <ToggleGroup
      v-model="view"
      class="toggle-group"
      aria-label="Layout"
      @value-change="keepOnePressed"
    >
      <Toggle value="list" class="toggle-group-item">
        <PhListBullets :size="16" />
        List
      </Toggle>
      <Toggle value="grid" class="toggle-group-item">
        <PhGridFour :size="16" />
        Grid
      </Toggle>
    </ToggleGroup>
    <ul class="toggle-group-files" :data-view="view[0]" aria-label="Files">
      <li v-for="file in files" :key="file.name" class="toggle-group-file">
        <PhFileText class="toggle-group-file-icon" :size="20" />
        <span class="toggle-group-file-name">{{ file.name }}</span>
        <span class="toggle-group-file-meta">{{ file.size }}</span>
      </li>
    </ul>
    <p class="demo-readout">
      Layout: <output data-testid="layout">{{ view[0] }}</output>
    </p>
  </div>
</template>
