<script setup lang="ts">
import { Menu, Menubar, ScrollArea } from 'base-vui-core'
import { PhCaretRight } from '@phosphor-icons/vue'
</script>

<template>
  <Menubar class="menubar">
    <Menu.Root>
      <Menu.Trigger class="menubar-trigger">File</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="6">
          <Menu.Popup class="popup menubar-popup">
            <ScrollArea.Root class="popup-scroll">
              <ScrollArea.Viewport class="popup-viewport">
                <Menu.Item class="popup-item menubar-item">
                  New
                  <span class="menubar-shortcut">⌘N</span>
                </Menu.Item>
                <Menu.Item class="popup-item menubar-item">
                  Open…
                  <span class="menubar-shortcut">⌘O</span>
                </Menu.Item>
                <Menu.Item class="popup-item menubar-item">
                  Save
                  <span class="menubar-shortcut">⌘S</span>
                </Menu.Item>
                <Menu.SubmenuRoot>
                  <Menu.SubmenuTrigger class="popup-item menubar-item menubar-submenu-trigger">
                    Export
                    <PhCaretRight :size="14" class="menubar-item-end" />
                  </Menu.SubmenuTrigger>
                  <Menu.Portal>
                    <Menu.Positioner class="positioner" :align-offset="-6">
                      <Menu.Popup class="popup menubar-popup">
                        <ScrollArea.Root class="popup-scroll">
                          <ScrollArea.Viewport class="popup-viewport">
                            <Menu.Item class="popup-item menubar-item">PDF</Menu.Item>
                            <Menu.Item class="popup-item menubar-item">PNG</Menu.Item>
                            <Menu.Item class="popup-item menubar-item">SVG</Menu.Item>
                          </ScrollArea.Viewport>
                          <ScrollArea.Scrollbar class="scrollbar">
                            <ScrollArea.Thumb class="scrollbar-thumb" />
                          </ScrollArea.Scrollbar>
                        </ScrollArea.Root>
                      </Menu.Popup>
                    </Menu.Positioner>
                  </Menu.Portal>
                </Menu.SubmenuRoot>
                <Menu.Separator class="popup-separator" />
                <Menu.Item class="popup-item menubar-item">
                  Print
                  <span class="menubar-shortcut">⌘P</span>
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

    <Menu.Root>
      <Menu.Trigger class="menubar-trigger">Edit</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="6">
          <Menu.Popup class="popup menubar-popup">
            <ScrollArea.Root class="popup-scroll">
              <ScrollArea.Viewport class="popup-viewport">
                <Menu.Item class="popup-item menubar-item">
                  Undo
                  <span class="menubar-shortcut">⌘Z</span>
                </Menu.Item>
                <Menu.Item class="popup-item menubar-item">
                  Redo
                  <span class="menubar-shortcut">⇧⌘Z</span>
                </Menu.Item>
                <Menu.Separator class="popup-separator" />
                <Menu.Item class="popup-item menubar-item">
                  Cut
                  <span class="menubar-shortcut">⌘X</span>
                </Menu.Item>
                <Menu.Item class="popup-item menubar-item">
                  Copy
                  <span class="menubar-shortcut">⌘C</span>
                </Menu.Item>
                <Menu.Item class="popup-item menubar-item">
                  Paste
                  <span class="menubar-shortcut">⌘V</span>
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

    <Menu.Root>
      <Menu.Trigger class="menubar-trigger">View</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="6">
          <Menu.Popup class="popup menubar-popup">
            <ScrollArea.Root class="popup-scroll">
              <ScrollArea.Viewport class="popup-viewport">
                <Menu.Item class="popup-item menubar-item">
                  Zoom in
                  <span class="menubar-shortcut">⌘+</span>
                </Menu.Item>
                <Menu.Item class="popup-item menubar-item">
                  Zoom out
                  <span class="menubar-shortcut">⌘−</span>
                </Menu.Item>
                <Menu.SubmenuRoot>
                  <Menu.SubmenuTrigger class="popup-item menubar-item menubar-submenu-trigger">
                    Layout
                    <PhCaretRight :size="14" class="menubar-item-end" />
                  </Menu.SubmenuTrigger>
                  <Menu.Portal>
                    <Menu.Positioner class="positioner" :align-offset="-6">
                      <Menu.Popup class="popup menubar-popup">
                        <ScrollArea.Root class="popup-scroll">
                          <ScrollArea.Viewport class="popup-viewport">
                            <Menu.Item class="popup-item menubar-item">Single page</Menu.Item>
                            <Menu.Item class="popup-item menubar-item">Two pages</Menu.Item>
                            <Menu.Item class="popup-item menubar-item">Continuous</Menu.Item>
                          </ScrollArea.Viewport>
                          <ScrollArea.Scrollbar class="scrollbar">
                            <ScrollArea.Thumb class="scrollbar-thumb" />
                          </ScrollArea.Scrollbar>
                        </ScrollArea.Root>
                      </Menu.Popup>
                    </Menu.Positioner>
                  </Menu.Portal>
                </Menu.SubmenuRoot>
                <Menu.Separator class="popup-separator" />
                <Menu.Item class="popup-item menubar-item">
                  Full screen
                  <span class="menubar-shortcut">⌃⌘F</span>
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

    <Menu.Root disabled>
      <Menu.Trigger class="menubar-trigger">Help</Menu.Trigger>
    </Menu.Root>
  </Menubar>
</template>
