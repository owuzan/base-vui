<script setup lang="ts">
import { Menu, Menubar, ScrollArea, Switch } from 'base-vui-core'
import { ref } from 'vue'

const locked = ref(false)
const menus = [
  { label: 'File', items: ['New', 'Duplicate', 'Rename'] },
  { label: 'Edit', items: ['Undo', 'Redo', 'Select all'] },
  { label: 'Share', items: ['Copy link', 'Invite people'] },
]
</script>

<template>
  <div class="menubar-stack">
    <Menubar class="menubar" :disabled="locked">
      <Menu.Root v-for="menu in menus" :key="menu.label">
        <Menu.Trigger class="menubar-trigger">{{ menu.label }}</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner class="positioner" :side-offset="6">
            <Menu.Popup class="popup menubar-popup">
              <ScrollArea.Root class="popup-scroll">
                <ScrollArea.Viewport class="popup-viewport">
                  <Menu.Item v-for="item in menu.items" :key="item" class="popup-item menubar-item">
                    {{ item }}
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
    </Menubar>
    <div class="menubar-toggle">
      <Switch.Root v-model:checked="locked" class="switch" aria-labelledby="menubar-lock-label">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
      <span id="menubar-lock-label">Lock the document</span>
    </div>
  </div>
</template>
