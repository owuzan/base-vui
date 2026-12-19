<script setup lang="ts">
import { Menu, ScrollArea } from 'base-vui-core'
import { PhCaretDown, PhCheck } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const panels = ref({ minimap: true, breadcrumbs: true, statusBar: false })
const shown = computed(() =>
  Object.entries(panels.value)
    .filter(([, on]) => on)
    .map(([name]) => name)
    .join(', '),
)
const density = ref('comfortable')
const densities = { compact: 'Compact', comfortable: 'Comfortable', spacious: 'Spacious' }
</script>

<template>
  <Menu.Root>
    <Menu.Trigger class="button menu-trigger">
      View
      <PhCaretDown :size="14" class="menu-trigger-icon" />
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" :side-offset="6">
        <Menu.Popup class="popup menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <Menu.Group>
                <Menu.GroupLabel class="popup-group-label">Panels</Menu.GroupLabel>
                <Menu.CheckboxItem
                  v-model:checked="panels.minimap"
                  class="popup-item menu-item menu-check-item"
                >
                  <Menu.CheckboxItemIndicator class="menu-check-indicator" keep-mounted>
                    <PhCheck :size="16" />
                  </Menu.CheckboxItemIndicator>
                  <span class="menu-check-label">Minimap</span>
                </Menu.CheckboxItem>
                <Menu.CheckboxItem
                  v-model:checked="panels.breadcrumbs"
                  class="popup-item menu-item menu-check-item"
                >
                  <Menu.CheckboxItemIndicator class="menu-check-indicator" keep-mounted>
                    <PhCheck :size="16" />
                  </Menu.CheckboxItemIndicator>
                  <span class="menu-check-label">Breadcrumbs</span>
                </Menu.CheckboxItem>
                <Menu.CheckboxItem
                  v-model:checked="panels.statusBar"
                  class="popup-item menu-item menu-check-item"
                >
                  <Menu.CheckboxItemIndicator class="menu-check-indicator" keep-mounted>
                    <PhCheck :size="16" />
                  </Menu.CheckboxItemIndicator>
                  <span class="menu-check-label">Status bar</span>
                </Menu.CheckboxItem>
              </Menu.Group>
              <Menu.Separator class="popup-separator" />
              <Menu.RadioGroup v-model="density">
                <Menu.GroupLabel class="popup-group-label">Density</Menu.GroupLabel>
                <Menu.RadioItem
                  v-for="(label, value) in densities"
                  :key="value"
                  :value
                  class="popup-item menu-item menu-check-item"
                >
                  <Menu.RadioItemIndicator class="menu-check-indicator" keep-mounted>
                    <span class="menu-radio-dot" />
                  </Menu.RadioItemIndicator>
                  <span class="menu-check-label">{{ label }}</span>
                </Menu.RadioItem>
              </Menu.RadioGroup>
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
    Panels:
    <output data-testid="panels">{{ shown || 'none' }}</output>
    · Density: <output data-testid="density">{{ density }}</output>
  </p>
</template>
