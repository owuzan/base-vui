<script setup lang="ts">
import { ContextMenu } from 'base-vui'
import {
  PhCursorClick,
  PhHeart,
  PhListPlus,
  PhPlay,
  PhQueue,
  PhShareNetwork,
} from '@phosphor-icons/vue'
</script>

<template>
  <ContextMenu.Root>
    <ContextMenu.Trigger class="context-menu-area">
      <PhCursorClick :size="22" class="context-menu-area-icon" />
      <span class="context-menu-area-title">Right click here</span>
      <span class="context-menu-area-hint">or long press on a touch screen</span>
    </ContextMenu.Trigger>
    <ContextMenu.Portal>
      <ContextMenu.Positioner class="positioner">
        <ContextMenu.Popup class="popup context-menu-popup">
          <ContextMenu.Item class="popup-item context-menu-item">
            <PhPlay :size="16" class="context-menu-item-icon" />
            Play next
          </ContextMenu.Item>
          <ContextMenu.Item class="popup-item context-menu-item">
            <PhQueue :size="16" class="context-menu-item-icon" />
            Play last
          </ContextMenu.Item>
          <ContextMenu.Separator class="popup-separator" />
          <ContextMenu.Item class="popup-item context-menu-item">
            <PhListPlus :size="16" class="context-menu-item-icon" />
            Add to library
          </ContextMenu.Item>
          <ContextMenu.Item class="popup-item context-menu-item">
            <PhHeart :size="16" class="context-menu-item-icon" />
            Favorite
            <span class="context-menu-shortcut">⌘L</span>
          </ContextMenu.Item>
          <ContextMenu.Separator class="popup-separator" />
          <ContextMenu.Item class="popup-item context-menu-item">
            <PhShareNetwork :size="16" class="context-menu-item-icon" />
            Share
          </ContextMenu.Item>
        </ContextMenu.Popup>
      </ContextMenu.Positioner>
    </ContextMenu.Portal>
  </ContextMenu.Root>
</template>
