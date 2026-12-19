<script setup lang="ts">
import { ContextMenu, ScrollArea } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const grid = ref(true)
const snap = ref(false)
const zoom = ref('100%')
const zoomLevels = ['Fit', '50%', '100%', '200%']
</script>

<template>
  <ContextMenu.Root>
    <ContextMenu.Trigger class="context-menu-area context-menu-canvas">
      <span v-if="grid" class="context-menu-canvas-grid" />
      <span class="context-menu-canvas-shape" />
      <span class="context-menu-area-hint">Right click the canvas</span>
    </ContextMenu.Trigger>
    <ContextMenu.Portal>
      <ContextMenu.Positioner class="positioner">
        <ContextMenu.Popup class="popup context-menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <ContextMenu.Group>
                <ContextMenu.GroupLabel class="popup-group-label">View</ContextMenu.GroupLabel>
                <ContextMenu.CheckboxItem
                  v-model:checked="grid"
                  class="popup-item context-menu-item context-menu-check-item"
                >
                  <ContextMenu.CheckboxItemIndicator
                    class="context-menu-check-indicator"
                    keep-mounted
                  >
                    <PhCheck :size="16" />
                  </ContextMenu.CheckboxItemIndicator>
                  <span class="context-menu-check-label">Show grid</span>
                  <span class="context-menu-shortcut">⌘'</span>
                </ContextMenu.CheckboxItem>
                <ContextMenu.CheckboxItem
                  v-model:checked="snap"
                  class="popup-item context-menu-item context-menu-check-item"
                >
                  <ContextMenu.CheckboxItemIndicator
                    class="context-menu-check-indicator"
                    keep-mounted
                  >
                    <PhCheck :size="16" />
                  </ContextMenu.CheckboxItemIndicator>
                  <span class="context-menu-check-label">Snap to grid</span>
                </ContextMenu.CheckboxItem>
              </ContextMenu.Group>
              <ContextMenu.Separator class="popup-separator" />
              <ContextMenu.RadioGroup v-model="zoom">
                <ContextMenu.GroupLabel class="popup-group-label">Zoom</ContextMenu.GroupLabel>
                <ContextMenu.RadioItem
                  v-for="level in zoomLevels"
                  :key="level"
                  :value="level"
                  class="popup-item context-menu-item context-menu-check-item"
                >
                  <ContextMenu.RadioItemIndicator class="context-menu-check-indicator" keep-mounted>
                    <span class="context-menu-radio-dot" />
                  </ContextMenu.RadioItemIndicator>
                  <span class="context-menu-check-label">{{ level }}</span>
                </ContextMenu.RadioItem>
              </ContextMenu.RadioGroup>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </ContextMenu.Popup>
      </ContextMenu.Positioner>
    </ContextMenu.Portal>
  </ContextMenu.Root>
  <p class="demo-readout">
    Grid: <output data-testid="grid">{{ grid ? 'on' : 'off' }}</output> · Snap:
    <output data-testid="snap">{{ snap ? 'on' : 'off' }}</output> · Zoom:
    <output data-testid="zoom">{{ zoom }}</output>
  </p>
</template>
