<script setup lang="ts">
import { ref } from 'vue'
import { Menu, Menubar } from 'base-vui-core'

const log = ref('')
const menus = [
  { name: 'File', items: ['New tab', 'New window', 'Print'] },
  { name: 'Edit', items: ['Undo', 'Redo', 'Find'] },
  { name: 'View', items: ['Zoom in', 'Zoom out', 'Full screen'] },
]
</script>

<template>
  <section class="demo-section">
    <h3>Horizontal menubar (hover switches once a menu is open)</h3>
    <Menubar class="bar">
      <Menu.Root v-for="menu in menus" :key="menu.name">
        <Menu.Trigger class="trigger">{{ menu.name }}</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner class="positioner" :side-offset="4">
            <Menu.Popup class="popup">
              <Menu.Item v-for="item in menu.items" :key="item" class="item" @click="log = item">
                {{ item }}
              </Menu.Item>
              <Menu.SubmenuRoot v-if="menu.name === 'File'">
                <Menu.SubmenuTrigger class="item">Share ›</Menu.SubmenuTrigger>
                <Menu.Portal>
                  <Menu.Positioner class="positioner">
                    <Menu.Popup class="popup">
                      <Menu.Item class="item" @click="log = 'Email link'">Email link</Menu.Item>
                      <Menu.Item class="item" @click="log = 'Copy link'">Copy link</Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.SubmenuRoot>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <Menu.Root disabled>
        <Menu.Trigger class="trigger">Disabled</Menu.Trigger>
      </Menu.Root>
    </Menubar>
    <p>last action: {{ log || '—' }}</p>
  </section>

  <section class="demo-section">
    <h3>Vertical, non-modal</h3>
    <Menubar class="bar vertical" orientation="vertical" :modal="false">
      <Menu.Root v-for="menu in menus" :key="menu.name">
        <Menu.Trigger class="trigger">{{ menu.name }}</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner class="positioner" :side-offset="4">
            <Menu.Popup class="popup">
              <Menu.Item v-for="item in menu.items" :key="item" class="item" @click="log = item">
                {{ item }}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </Menubar>
  </section>
</template>

<style scoped>
.bar {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
}
.bar.vertical {
  flex-direction: column;
}
.trigger {
  padding: 6px 12px;
  border: none;
  border-radius: 5px;
  background: none;
  font: inherit;
  text-align: start;
  cursor: default;
}
.trigger:focus-visible,
.trigger[data-popup-open] {
  background: #eef2ff;
  outline: none;
}
.trigger[data-disabled] {
  opacity: 0.45;
}
.positioner {
  z-index: 10;
}
.popup {
  min-width: 160px;
  padding: 4px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
  outline: none;
}
.item {
  padding: 6px 10px;
  border-radius: 4px;
  cursor: default;
  outline: none;
}
.item[data-highlighted] {
  background: #eef2ff;
}
.item[data-popup-open]:not([data-highlighted]) {
  background: #f5f5f5;
}
</style>
