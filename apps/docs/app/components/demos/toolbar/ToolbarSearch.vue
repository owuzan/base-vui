<script setup lang="ts">
import { ToggleGroup, Toggle, Toolbar } from 'base-vui-core'
import {
  PhFileImage,
  PhFilePdf,
  PhFileText,
  PhFolderPlus,
  PhMagnifyingGlass,
  PhUploadSimple,
} from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const icons = { pdf: PhFilePdf, text: PhFileText, image: PhFileImage }

const files: { name: string; kind: keyof typeof icons; size: string }[] = [
  { name: 'Quarterly report.pdf', kind: 'pdf', size: '2.4 MB' },
  { name: 'Roadmap notes.txt', kind: 'text', size: '12 KB' },
  { name: 'Team offsite.png', kind: 'image', size: '860 KB' },
  { name: 'Invoice 1042.pdf', kind: 'pdf', size: '96 KB' },
]

const query = ref('')
const kinds = ref<string[]>([])

const visible = computed(() =>
  files.filter(
    (file) =>
      (kinds.value.length === 0 || kinds.value.includes(file.kind)) &&
      file.name.toLowerCase().includes(query.value.trim().toLowerCase()),
  ),
)
</script>

<template>
  <div class="toolbar-stack">
    <Toolbar.Root class="toolbar toolbar-files-bar" aria-label="Files">
      <Toolbar.Button class="toolbar-button" data-shape="square" aria-label="New folder">
        <PhFolderPlus :size="16" />
      </Toolbar.Button>
      <Toolbar.Button class="toolbar-button" data-shape="square" aria-label="Upload">
        <PhUploadSimple :size="16" />
      </Toolbar.Button>

      <Toolbar.Separator class="toolbar-separator" />

      <ToggleGroup v-model="kinds" multiple class="toolbar-group" aria-label="File type">
        <Toolbar.Button as-child>
          <Toggle value="pdf" class="toolbar-button">PDF</Toggle>
        </Toolbar.Button>
        <Toolbar.Button as-child>
          <Toggle value="image" class="toolbar-button">Images</Toggle>
        </Toolbar.Button>
      </ToggleGroup>

      <Toolbar.Separator class="toolbar-separator" />

      <div class="toolbar-search">
        <PhMagnifyingGlass :size="14" class="toolbar-search-icon" />
        <Toolbar.Input
          v-model="query"
          class="toolbar-input"
          type="search"
          placeholder="Search files"
          aria-label="Search files"
        />
      </div>
    </Toolbar.Root>

    <ul class="toolbar-files" aria-label="Results">
      <li v-for="file in visible" :key="file.name" class="toolbar-file">
        <component :is="icons[file.kind]" :size="18" class="toolbar-file-icon" />
        {{ file.name }}
        <span class="toolbar-file-meta">{{ file.size }}</span>
      </li>
      <li v-if="visible.length === 0" class="toolbar-files-empty">No files match.</li>
    </ul>
  </div>
</template>
