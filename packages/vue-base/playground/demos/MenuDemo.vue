<script setup lang="ts">
import { ref } from 'vue'
import { Menu } from 'base-vui-core'

const log = ref('')
const showGrid = ref(true)
const showRulers = ref(false)
const sort = ref('name')
const open = ref(false)

const fileMenu = Menu.createHandle<{ items: string[] }>()
const menus = {
  file: ['New', 'Open', 'Save'],
  edit: ['Undo', 'Redo', 'Cut', 'Copy', 'Paste'],
}
const itemsOf = (payload: unknown) => (payload as { items: string[] } | undefined)?.items ?? []
const highlighted = ref('')
const query = ref('')
</script>

<template>
  <section class="demo-section">
    <h3>Basic, checkbox, radio, groups and submenu</h3>
    <Menu.Root v-model:open="open">
      <Menu.Trigger class="btn">Edit</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="6">
          <Menu.Popup class="popup">
            <Menu.Arrow class="arrow" />
            <Menu.Item class="item" @click="log = 'Cut'">Cut</Menu.Item>
            <Menu.Item class="item" @click="log = 'Copy'">Copy</Menu.Item>
            <Menu.Item class="item" disabled>Paste (disabled)</Menu.Item>
            <Menu.Separator class="separator" />
            <Menu.Group>
              <Menu.GroupLabel class="label">View</Menu.GroupLabel>
              <Menu.CheckboxItem v-model:checked="showGrid" class="item">
                <Menu.CheckboxItemIndicator class="indicator" keep-mounted
                  >✓</Menu.CheckboxItemIndicator
                >
                Show grid
              </Menu.CheckboxItem>
              <Menu.CheckboxItem v-model:checked="showRulers" class="item">
                <Menu.CheckboxItemIndicator class="indicator" keep-mounted
                  >✓</Menu.CheckboxItemIndicator
                >
                Show rulers
              </Menu.CheckboxItem>
            </Menu.Group>
            <Menu.Separator class="separator" />
            <Menu.RadioGroup v-model="sort">
              <Menu.GroupLabel class="label">Sort by</Menu.GroupLabel>
              <Menu.RadioItem
                v-for="key in ['name', 'date', 'size']"
                :key="key"
                :value="key"
                class="item"
              >
                <Menu.RadioItemIndicator class="indicator" keep-mounted>•</Menu.RadioItemIndicator>
                {{ key }}
              </Menu.RadioItem>
            </Menu.RadioGroup>
            <Menu.Separator class="separator" />
            <Menu.SubmenuRoot>
              <Menu.SubmenuTrigger class="item">Share ›</Menu.SubmenuTrigger>
              <Menu.Portal>
                <Menu.Positioner class="positioner" :align-offset="-4">
                  <Menu.Popup class="popup">
                    <Menu.Item class="item" @click="log = 'Email'">Email</Menu.Item>
                    <Menu.Item class="item" @click="log = 'Message'">Message</Menu.Item>
                    <Menu.SubmenuRoot>
                      <Menu.SubmenuTrigger class="item">Social ›</Menu.SubmenuTrigger>
                      <Menu.Portal>
                        <Menu.Positioner class="positioner">
                          <Menu.Popup class="popup">
                            <Menu.Item class="item" @click="log = 'Mastodon'">Mastodon</Menu.Item>
                            <Menu.Item class="item" @click="log = 'Bluesky'">Bluesky</Menu.Item>
                          </Menu.Popup>
                        </Menu.Positioner>
                      </Menu.Portal>
                    </Menu.SubmenuRoot>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.SubmenuRoot>
            <Menu.LinkItem class="item" href="#menu">Docs link</Menu.LinkItem>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
    <p>
      open: {{ open }} · last action: {{ log || '—' }} · grid: {{ showGrid }} · rulers:
      {{ showRulers }} · sort: {{ sort }}
    </p>
  </section>

  <section class="demo-section">
    <h3>Open on hover, non-modal</h3>
    <Menu.Root :modal="false">
      <Menu.Trigger class="btn" open-on-hover :delay="150" :close-delay="100"
        >Hover me</Menu.Trigger
      >
      <Menu.Portal>
        <Menu.Positioner class="positioner" side="right" align="start" :side-offset="4">
          <Menu.Popup class="popup">
            <Menu.Item class="item">Profile</Menu.Item>
            <Menu.Item class="item">Settings</Menu.Item>
            <Menu.Item class="item">Sign out</Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  </section>

  <section class="demo-section">
    <h3>Detached triggers with payload and Viewport</h3>
    <div class="row">
      <Menu.Trigger :handle="fileMenu" class="btn" :payload="{ items: menus.file }">
        File
      </Menu.Trigger>
      <Menu.Trigger :handle="fileMenu" class="btn" :payload="{ items: menus.edit }">
        Edit
      </Menu.Trigger>
      <button class="btn" @click="fileMenu.open(null)">Open imperatively</button>
    </div>
    <Menu.Root
      v-slot="{ payload }"
      :handle="fileMenu"
      @item-highlighted="
        (el, details) => (highlighted = `${details.label ?? '-'} (${details.reason})`)
      "
    >
      <Menu.Portal>
        <Menu.Positioner class="positioner moving" :side-offset="6">
          <Menu.Popup class="popup">
            <Menu.Viewport class="viewport">
              <Menu.Item v-for="name in itemsOf(payload)" :key="name" class="item">
                {{ name }}
              </Menu.Item>
            </Menu.Viewport>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
    <p>Highlighted: {{ highlighted || '-' }}</p>
  </section>

  <section class="demo-section">
    <h3>Filtering</h3>
    <Menu.FilterProvider v-model="query" auto-highlight>
      <Menu.Root>
        <Menu.Trigger class="btn">Actions</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner class="positioner" :side-offset="6">
            <Menu.Popup class="popup">
              <div class="search">
                <Menu.Input class="input" aria-label="Filter actions" placeholder="Filter…" />
                <Menu.Clear class="clear" aria-label="Clear">×</Menu.Clear>
              </div>
              <Menu.Empty class="label">No results.</Menu.Empty>
              <Menu.List>
                <Menu.Group class="group">
                  <Menu.GroupLabel class="label">File</Menu.GroupLabel>
                  <Menu.Item class="item" @click="log = 'Rename'">Rename</Menu.Item>
                  <Menu.Item class="item" label="Duplicate" @click="log = 'Copy'">Copy</Menu.Item>
                </Menu.Group>
                <Menu.Group class="group">
                  <Menu.GroupLabel class="label">Danger</Menu.GroupLabel>
                  <Menu.Item class="item" @click="log = 'Delete'">Delete</Menu.Item>
                  <Menu.Item class="item" @click="log = 'Archive'">Archive</Menu.Item>
                </Menu.Group>
              </Menu.List>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </Menu.FilterProvider>
    <p>Query: "{{ query }}" · Last action: {{ log || '-' }}</p>
  </section>

  <section class="demo-section">
    <h3>Horizontal orientation</h3>
    <Menu.Root orientation="horizontal">
      <Menu.Trigger class="btn">Align</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="6">
          <Menu.Popup class="popup horizontal">
            <Menu.Item class="item">Left</Menu.Item>
            <Menu.Item class="item">Center</Menu.Item>
            <Menu.Item class="item">Right</Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  </section>
</template>

<style scoped>
.btn {
  height: 34px;
  padding: 0 14px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
.btn[data-popup-open] {
  background: #f1f1f1;
}
.positioner {
  z-index: 10;
}
.positioner.moving {
  transition:
    top 150ms,
    left 150ms;
}
.row {
  display: flex;
  gap: 8px;
}
.viewport [data-previous] {
  position: absolute;
  width: var(--popup-width);
  transition: opacity 150ms;
}
.viewport [data-previous][data-ending-style],
.viewport [data-current][data-starting-style] {
  opacity: 0;
}
.viewport [data-current] {
  transition: opacity 150ms;
}
.search {
  display: flex;
  gap: 4px;
  padding: 4px;
}
.input {
  flex: 1;
  height: 28px;
  padding: 0 8px;
  border: 1px solid #d4d4d4;
  border-radius: 4px;
  font: inherit;
}
.input[data-highlighted] {
  outline: 2px solid #6366f1;
}
.clear {
  border: none;
  background: none;
  cursor: pointer;
}
.group[hidden],
.item[hidden] {
  display: none;
}
.popup {
  min-width: 180px;
  padding: 4px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
  outline: none;
  transform-origin: var(--transform-origin);
  transition:
    opacity 120ms,
    transform 120ms;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
.popup.horizontal {
  display: flex;
  min-width: 0;
}
.item {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 6px 10px;
  border-radius: 4px;
  color: inherit;
  text-decoration: none;
  cursor: default;
  outline: none;
  user-select: none;
}
.item[data-highlighted] {
  background: #eef2ff;
  color: #3730a3;
}
.item[data-popup-open]:not([data-highlighted]) {
  background: #f5f5f5;
}
.item[data-disabled] {
  opacity: 0.45;
}
.indicator {
  width: 12px;
}
.indicator[data-unchecked] {
  visibility: hidden;
}
.indicator[hidden] {
  display: inline-block;
}
.label {
  padding: 6px 10px 2px;
  font-size: 12px;
  color: #737373;
}
.separator {
  height: 1px;
  margin: 4px 0;
  background: #e5e5e5;
}
.arrow {
  width: 10px;
  height: 10px;
  background: #fff;
  border: 1px solid #e5e5e5;
  transform: rotate(45deg);
}
.arrow[data-side='bottom'] {
  top: -6px;
  border-right: none;
  border-bottom: none;
}
.arrow[data-side='top'] {
  bottom: -6px;
  border-left: none;
  border-top: none;
}
</style>
