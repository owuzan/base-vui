<script setup lang="ts">
import { Listbox } from 'base-vui-core'
import { PhFileImage, PhFilePdf, PhFileText, PhFolderSimple } from '@phosphor-icons/vue'
import { ref } from 'vue'

const files = [
  { name: 'Assets', icon: PhFolderSimple, size: '12 items' },
  { name: 'brief.pdf', icon: PhFilePdf, size: '2.4 MB' },
  { name: 'cover.png', icon: PhFileImage, size: '860 KB' },
  { name: 'notes.md', icon: PhFileText, size: '4 KB' },
  { name: 'moodboard.png', icon: PhFileImage, size: '3.1 MB' },
  { name: 'budget.pdf', icon: PhFilePdf, size: '180 KB' },
]
const selected = ref<string[]>(['brief.pdf'])
</script>

<template>
  <Listbox.Root v-model="selected" multiple="opt-in" activate-on-focus>
    <div class="listbox">
      <Listbox.Label class="listbox-label">Project files</Listbox.Label>
      <Listbox.List class="listbox-list">
        <Listbox.Item
          v-for="file in files"
          :key="file.name"
          :value="file.name"
          class="listbox-item listbox-file-item"
        >
          <component :is="file.icon" :size="18" class="listbox-file-icon" />
          <span class="listbox-item-title">{{ file.name }}</span>
          <span class="listbox-item-trailing">{{ file.size }}</span>
        </Listbox.Item>
      </Listbox.List>
    </div>
  </Listbox.Root>
  <p class="demo-readout">
    Selected: <output data-testid="files">{{ selected.join(', ') || 'nothing' }}</output>
  </p>
</template>
