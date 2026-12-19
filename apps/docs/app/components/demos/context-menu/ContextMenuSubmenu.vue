<script setup lang="ts">
import { ContextMenu, ScrollArea } from 'base-vui-core'
import {
  PhCaretRight,
  PhHeart,
  PhMusicNotes,
  PhPlay,
  PhPlaylist,
  PhPlus,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const playlists = [
  'Get Up!',
  'Inside Out',
  'Night Beats',
  'Morning Run',
  'Deep Focus',
  'Road Trip',
  'Rainy Sunday',
  'Late Night Jazz',
  'Throwbacks',
  'Coding Flow',
  'Dinner Party',
  'Summer 2026',
]
const added = ref('none')
</script>

<template>
  <ContextMenu.Root>
    <ContextMenu.Trigger class="context-menu-area context-menu-track">
      <span class="context-menu-cover">
        <PhMusicNotes :size="22" />
      </span>
      <span class="context-menu-track-text">
        <span class="context-menu-area-title">Midnight City</span>
        <span class="context-menu-area-hint">M83 · Hurry Up, We're Dreaming</span>
      </span>
    </ContextMenu.Trigger>
    <ContextMenu.Portal>
      <ContextMenu.Positioner class="positioner">
        <ContextMenu.Popup class="popup context-menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <ContextMenu.Item class="popup-item context-menu-item">
                <PhPlay :size="16" class="context-menu-item-icon" />
                Play next
              </ContextMenu.Item>
              <ContextMenu.SubmenuRoot>
                <ContextMenu.SubmenuTrigger
                  class="popup-item context-menu-item context-menu-submenu-trigger"
                >
                  <PhPlaylist :size="16" class="context-menu-item-icon" />
                  Add to playlist
                  <PhCaretRight :size="14" class="context-menu-item-end" />
                </ContextMenu.SubmenuTrigger>
                <ContextMenu.Portal>
                  <ContextMenu.Positioner class="positioner" :align-offset="-6">
                    <ContextMenu.Popup class="popup context-menu-popup">
                      <ScrollArea.Root class="scroll-area">
                        <ScrollArea.Viewport
                          class="scroll-area-viewport context-menu-scroll-viewport"
                        >
                          <ScrollArea.Content>
                            <ContextMenu.Item
                              v-for="name in playlists"
                              :key="name"
                              class="popup-item context-menu-item"
                              @click="added = name"
                            >
                              {{ name }}
                            </ContextMenu.Item>
                          </ScrollArea.Content>
                        </ScrollArea.Viewport>
                        <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
                          <ScrollArea.Thumb class="scrollbar-thumb" />
                        </ScrollArea.Scrollbar>
                      </ScrollArea.Root>
                      <ContextMenu.Separator class="popup-separator" />
                      <ContextMenu.Item
                        class="popup-item context-menu-item"
                        @click="added = 'New playlist'"
                      >
                        <PhPlus :size="16" class="context-menu-item-icon" />
                        New playlist…
                      </ContextMenu.Item>
                    </ContextMenu.Popup>
                  </ContextMenu.Positioner>
                </ContextMenu.Portal>
              </ContextMenu.SubmenuRoot>
              <ContextMenu.Separator class="popup-separator" />
              <ContextMenu.Item class="popup-item context-menu-item">
                <PhHeart :size="16" class="context-menu-item-icon" />
                Favorite
              </ContextMenu.Item>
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
    Added to: <output data-testid="playlist">{{ added }}</output>
  </p>
</template>
