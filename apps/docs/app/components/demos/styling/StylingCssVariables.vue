<script setup lang="ts">
import { Menu, ScrollArea } from 'base-vui-core'
import { PhCaretUpDown, PhCheck, PhFolderSimple } from '@phosphor-icons/vue'
import { ref } from 'vue'

const projects = [
  'Billing service',
  'Checkout',
  'Customer portal',
  'Design system',
  'Docs site',
  'Edge functions',
  'Growth experiments',
  'Internal tools',
  'Marketing site',
  'Mobile app',
  'Notifications',
  'Search indexer',
]
const project = ref('Docs site')
</script>

<template>
  <div class="styling-stack">
    <Menu.Root>
      <Menu.Trigger class="button styling-menu-trigger">
        <PhFolderSimple :size="16" />
        <span class="styling-menu-trigger-label">{{ project }}</span>
        <PhCaretUpDown :size="16" class="styling-menu-trigger-icon" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="6">
          <Menu.Popup class="popup styling-menu-popup">
            <ScrollArea.Root class="scroll-area">
              <ScrollArea.Viewport class="scroll-area-viewport styling-menu-viewport">
                <ScrollArea.Content>
                  <Menu.Item
                    v-for="name in projects"
                    :key="name"
                    class="popup-item"
                    @click="project = name"
                  >
                    {{ name }}
                    <PhCheck v-if="name === project" :size="16" />
                  </Menu.Item>
                </ScrollArea.Content>
              </ScrollArea.Viewport>
              <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
                <ScrollArea.Thumb class="scrollbar-thumb" />
              </ScrollArea.Scrollbar>
            </ScrollArea.Root>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
    <p class="demo-readout">
      Project <output data-testid="project">{{ project }}</output>
    </p>
  </div>
</template>
