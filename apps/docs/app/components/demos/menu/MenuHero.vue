<script setup lang="ts">
import { Menu } from 'base-vui'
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
          <Menu.Item class="popup-item menu-item">
            <PhPencilSimple :size="16" class="menu-item-icon" />
            Rename
            <span class="menu-shortcut">⌘R</span>
          </Menu.Item>
          <Menu.Item class="popup-item menu-item">
            <PhCopy :size="16" class="menu-item-icon" />
            Duplicate
            <span class="menu-shortcut">⌘D</span>
          </Menu.Item>
          <Menu.Item class="popup-item menu-item">
            <PhArchive :size="16" class="menu-item-icon" />
            Archive
          </Menu.Item>
          <Menu.Separator class="popup-separator" />
          <Menu.Item class="popup-item menu-item" data-variant="danger">
            <PhTrash :size="16" class="menu-item-icon" />
            Delete
            <span class="menu-shortcut">⌘⌫</span>
          </Menu.Item>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
</template>
