<script setup lang="ts">
import { Menu, Menubar, ScrollArea } from 'base-vui-core'
import { ref } from 'vue'

const note = ref('Meeting notes\n\n')
const snippets = {
  Heading: '## Section\n',
  Checklist: '- [ ] Follow up\n',
  Divider: '---\n',
  Signature: '— Ada\n',
}

function insert(text: string) {
  note.value += text
}
</script>

<template>
  <div class="menubar-document">
    <Menubar class="menubar menubar-document-bar" :modal="false">
      <Menu.Root>
        <Menu.Trigger class="menubar-trigger">Insert</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner class="positioner" :side-offset="6">
            <Menu.Popup class="popup menubar-popup">
              <ScrollArea.Root class="popup-scroll">
                <ScrollArea.Viewport class="popup-viewport">
                  <Menu.Item
                    v-for="(text, label) in snippets"
                    :key="label"
                    class="popup-item menubar-item"
                    @click="insert(text)"
                  >
                    {{ label }}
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
                  <Menu.Item class="popup-item menubar-item" @click="note = ''"
                    >Clear note</Menu.Item
                  >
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
    <textarea v-model="note" class="menubar-document-text" aria-label="Note" rows="6" />
  </div>
</template>
