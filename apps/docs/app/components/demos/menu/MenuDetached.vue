<script setup lang="ts">
import { Menu, ScrollArea } from 'base-vui-core'
import { PhDotsThree, PhDownloadSimple, PhPencilSimple, PhTrash } from '@phosphor-icons/vue'
import { ref } from 'vue'

interface FileRow {
  name: string
  size: string
}

const files: FileRow[] = [
  { name: 'quarterly-report.pdf', size: '2.4 MB' },
  { name: 'brand-assets.zip', size: '18.1 MB' },
  { name: 'roadmap.md', size: '6 KB' },
]
const fileMenu = Menu.createHandle<FileRow>()
const lastAction = ref('none')

function act(action: string, payload: unknown) {
  lastAction.value = `${action} ${(payload as FileRow).name}`
}
</script>

<template>
  <ul class="menu-rows">
    <li v-for="file in files" :key="file.name" class="menu-row">
      <div class="menu-row-text">
        <span class="menu-row-title">{{ file.name }}</span>
        <span class="menu-row-meta">{{ file.size }}</span>
      </div>
      <Menu.Trigger
        :handle="fileMenu"
        :payload="file"
        class="button menu-trigger"
        data-variant="ghost"
        data-shape="square"
        data-size="sm"
        :aria-label="`Actions for ${file.name}`"
      >
        <PhDotsThree :size="16" weight="bold" />
      </Menu.Trigger>
    </li>
  </ul>

  <Menu.Root v-slot="{ payload }" :handle="fileMenu">
    <Menu.Portal>
      <Menu.Positioner class="positioner" align="end" :side-offset="4">
        <Menu.Popup class="popup menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <Menu.Item class="popup-item menu-item" @click="act('Rename', payload)">
                <PhPencilSimple :size="16" class="menu-item-icon" />
                Rename
              </Menu.Item>
              <Menu.Item class="popup-item menu-item" @click="act('Download', payload)">
                <PhDownloadSimple :size="16" class="menu-item-icon" />
                Download
              </Menu.Item>
              <Menu.Separator class="popup-separator" />
              <Menu.Item
                class="popup-item menu-item"
                data-variant="danger"
                @click="act('Delete', payload)"
              >
                <PhTrash :size="16" class="menu-item-icon" />
                Delete
              </Menu.Item>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
  <p class="demo-readout">
    Last action: <output data-testid="file-action">{{ lastAction }}</output>
  </p>
</template>
