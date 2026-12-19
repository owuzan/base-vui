<script setup lang="ts">
import { Menu, Menubar, ScrollArea } from 'base-vui-core'
import { PhCaretRight, PhCheck } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const panels = ref({ toolbar: true, sidebar: true, statusBar: false })
const shown = computed(() =>
  Object.entries(panels.value)
    .filter(([, on]) => on)
    .map(([name]) => name)
    .join(', '),
)
const zoom = ref('100%')
const zoomLevels = ['50%', '75%', '100%', '125%', '150%']
const theme = ref('system')
const themes = { light: 'Light', dark: 'Dark', system: 'Match system' }
</script>

<template>
  <Menubar class="menubar">
    <Menu.Root>
      <Menu.Trigger class="menubar-trigger">View</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="6">
          <Menu.Popup class="popup menubar-popup">
            <ScrollArea.Root class="popup-scroll">
              <ScrollArea.Viewport class="popup-viewport">
                <Menu.Group>
                  <Menu.GroupLabel class="popup-group-label">Panels</Menu.GroupLabel>
                  <Menu.CheckboxItem
                    v-model:checked="panels.toolbar"
                    class="popup-item menubar-item menubar-check-item"
                  >
                    <Menu.CheckboxItemIndicator class="menubar-check-indicator" keep-mounted>
                      <PhCheck :size="16" />
                    </Menu.CheckboxItemIndicator>
                    <span class="menubar-check-label">Toolbar</span>
                  </Menu.CheckboxItem>
                  <Menu.CheckboxItem
                    v-model:checked="panels.sidebar"
                    class="popup-item menubar-item menubar-check-item"
                  >
                    <Menu.CheckboxItemIndicator class="menubar-check-indicator" keep-mounted>
                      <PhCheck :size="16" />
                    </Menu.CheckboxItemIndicator>
                    <span class="menubar-check-label">Sidebar</span>
                  </Menu.CheckboxItem>
                  <Menu.CheckboxItem
                    v-model:checked="panels.statusBar"
                    class="popup-item menubar-item menubar-check-item"
                  >
                    <Menu.CheckboxItemIndicator class="menubar-check-indicator" keep-mounted>
                      <PhCheck :size="16" />
                    </Menu.CheckboxItemIndicator>
                    <span class="menubar-check-label">Status bar</span>
                  </Menu.CheckboxItem>
                </Menu.Group>
                <Menu.Separator class="popup-separator" />
                <Menu.SubmenuRoot>
                  <Menu.SubmenuTrigger class="popup-item menubar-item menubar-submenu-trigger">
                    Zoom
                    <span class="menubar-item-value">{{ zoom }}</span>
                    <PhCaretRight :size="14" class="menubar-item-end" />
                  </Menu.SubmenuTrigger>
                  <Menu.Portal>
                    <Menu.Positioner class="positioner" :align-offset="-6">
                      <Menu.Popup class="popup menubar-popup">
                        <ScrollArea.Root class="popup-scroll">
                          <ScrollArea.Viewport class="popup-viewport">
                            <Menu.RadioGroup v-model="zoom">
                              <Menu.RadioItem
                                v-for="level in zoomLevels"
                                :key="level"
                                :value="level"
                                class="popup-item menubar-item menubar-check-item"
                              >
                                <Menu.RadioItemIndicator
                                  class="menubar-check-indicator"
                                  keep-mounted
                                >
                                  <span class="menubar-radio-dot" />
                                </Menu.RadioItemIndicator>
                                <span class="menubar-check-label">{{ level }}</span>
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
                </Menu.SubmenuRoot>
              </ScrollArea.Viewport>
              <ScrollArea.Scrollbar class="scrollbar">
                <ScrollArea.Thumb class="scrollbar-thumb" />
              </ScrollArea.Scrollbar>
            </ScrollArea.Root>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>

    <Menu.Root>
      <Menu.Trigger class="menubar-trigger">Appearance</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="6">
          <Menu.Popup class="popup menubar-popup">
            <ScrollArea.Root class="popup-scroll">
              <ScrollArea.Viewport class="popup-viewport">
                <Menu.RadioGroup v-model="theme">
                  <Menu.GroupLabel class="popup-group-label">Editor theme</Menu.GroupLabel>
                  <Menu.RadioItem
                    v-for="(label, value) in themes"
                    :key="value"
                    :value
                    class="popup-item menubar-item menubar-check-item"
                  >
                    <Menu.RadioItemIndicator class="menubar-check-indicator" keep-mounted>
                      <span class="menubar-radio-dot" />
                    </Menu.RadioItemIndicator>
                    <span class="menubar-check-label">{{ label }}</span>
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
  </Menubar>
  <p class="demo-readout">
    Panels: <output data-testid="panels">{{ shown || 'none' }}</output> · Zoom:
    <output data-testid="zoom">{{ zoom }}</output> · Theme:
    <output data-testid="theme">{{ theme }}</output>
  </p>
</template>
