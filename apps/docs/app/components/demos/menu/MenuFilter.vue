<script setup lang="ts">
import { Menu, ScrollArea } from 'base-vui-core'
import { PhCaretDown, PhCheck, PhMagnifyingGlass, PhX } from '@phosphor-icons/vue'
import { ref } from 'vue'

const projects = [
  'acme-storefront',
  'analytics-pipeline',
  'api-gateway',
  'billing-service',
  'design-system',
  'docs-site',
  'edge-functions',
  'email-templates',
  'feature-flags',
  'image-resizer',
  'marketing-site',
  'mobile-app',
  'notifications',
  'search-indexer',
  'status-page',
  'support-portal',
]
const project = ref('docs-site')
</script>

<template>
  <Menu.FilterProvider auto-highlight>
    <Menu.Root>
      <Menu.Trigger class="button menu-trigger">
        Move to project
        <PhCaretDown :size="14" class="menu-trigger-icon" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" align="start" :side-offset="6">
          <Menu.Popup class="popup menu-popup">
            <div class="menu-search">
              <PhMagnifyingGlass :size="16" />
              <Menu.Input
                class="menu-search-input"
                placeholder="Search projects"
                aria-label="Search projects"
              />
              <Menu.Clear class="menu-search-clear" aria-label="Clear search">
                <PhX :size="12" />
              </Menu.Clear>
            </div>
            <ScrollArea.Root class="scroll-area">
              <ScrollArea.Viewport class="scroll-area-viewport menu-scroll-viewport">
                <ScrollArea.Content>
                  <Menu.List>
                    <Menu.Item
                      v-for="name in projects"
                      :key="name"
                      class="popup-item menu-item"
                      @click="project = name"
                    >
                      {{ name }}
                      <PhCheck v-if="name === project" :size="16" class="menu-item-end" />
                    </Menu.Item>
                  </Menu.List>
                  <Menu.Empty class="menu-empty">No projects found.</Menu.Empty>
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
  </Menu.FilterProvider>
  <p class="demo-readout">
    Project: <output data-testid="project">{{ project }}</output>
  </p>
</template>
