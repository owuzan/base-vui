<script setup lang="ts">
import { Menu, ScrollArea } from 'base-vui-core'
import { PhArchive, PhCaretDown, PhCopy, PhPencilSimple, PhTrash } from '@phosphor-icons/vue'
</script>

<template>
  <Menu.Root>
    <Menu.Trigger class="button menu-trigger">
      Actions
      <PhCaretDown :size="14" class="menu-trigger-icon" />
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" :side-offset="6">
        <Menu.Popup class="popup menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <Menu.Item class="popup-item menu-item">
                <PhPencilSimple :size="16" class="menu-item-icon" />
                Rename
              </Menu.Item>
              <Menu.Item class="popup-item menu-item">
                <PhCopy :size="16" class="menu-item-icon" />
                Duplicate
              </Menu.Item>
              <Menu.Item class="popup-item menu-item">
                <PhArchive :size="16" class="menu-item-icon" />
                Archive
              </Menu.Item>
              <Menu.Separator class="popup-separator" />
              <Menu.Item class="popup-item menu-item" data-variant="danger">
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
</template>
