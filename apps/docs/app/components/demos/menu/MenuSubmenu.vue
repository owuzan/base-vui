<script setup lang="ts">
import { Menu, ScrollArea } from 'base-vui-core'
import {
  PhCaretDown,
  PhCaretRight,
  PhCopy,
  PhEnvelope,
  PhFolderSimple,
  PhLink,
  PhShareNetwork,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const folders = ['Drafts', 'Q3 planning', 'Shared with me']
const lastAction = ref('none')
</script>

<template>
  <Menu.Root>
    <Menu.Trigger class="button menu-trigger">
      Document
      <PhCaretDown :size="14" class="menu-trigger-icon" />
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" :side-offset="6">
        <Menu.Popup class="popup menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <Menu.Item class="popup-item menu-item" @click="lastAction = 'Duplicated'">
                <PhCopy :size="16" class="menu-item-icon" />
                Duplicate
              </Menu.Item>
              <Menu.SubmenuRoot>
                <Menu.SubmenuTrigger class="popup-item menu-item menu-submenu-trigger">
                  <PhFolderSimple :size="16" class="menu-item-icon" />
                  Move to
                  <PhCaretRight :size="14" class="menu-item-end" />
                </Menu.SubmenuTrigger>
                <Menu.Portal>
                  <Menu.Positioner class="positioner" :align-offset="-6">
                    <Menu.Popup class="popup menu-popup">
                      <ScrollArea.Root class="popup-scroll">
                        <ScrollArea.Viewport class="popup-viewport">
                          <Menu.Item
                            v-for="folder in folders"
                            :key="folder"
                            class="popup-item menu-item"
                            @click="lastAction = `Moved to ${folder}`"
                          >
                            {{ folder }}
                          </Menu.Item>
                        </ScrollArea.Viewport>
                        <ScrollArea.Scrollbar class="scrollbar">
                          <ScrollArea.Thumb class="scrollbar-thumb" />
                        </ScrollArea.Scrollbar>
                      </ScrollArea.Root>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.SubmenuRoot>
              <Menu.SubmenuRoot>
                <Menu.SubmenuTrigger class="popup-item menu-item menu-submenu-trigger">
                  <PhShareNetwork :size="16" class="menu-item-icon" />
                  Share
                  <PhCaretRight :size="14" class="menu-item-end" />
                </Menu.SubmenuTrigger>
                <Menu.Portal>
                  <Menu.Positioner class="positioner" :align-offset="-6">
                    <Menu.Popup class="popup menu-popup">
                      <ScrollArea.Root class="popup-scroll">
                        <ScrollArea.Viewport class="popup-viewport">
                          <Menu.Item
                            class="popup-item menu-item"
                            @click="lastAction = 'Link copied'"
                          >
                            <PhLink :size="16" class="menu-item-icon" />
                            Copy link
                          </Menu.Item>
                          <Menu.Item
                            class="popup-item menu-item"
                            @click="lastAction = 'Sent by email'"
                          >
                            <PhEnvelope :size="16" class="menu-item-icon" />
                            Email
                          </Menu.Item>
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
  <p class="demo-readout">
    Last action: <output data-testid="document-action">{{ lastAction }}</output>
  </p>
</template>
