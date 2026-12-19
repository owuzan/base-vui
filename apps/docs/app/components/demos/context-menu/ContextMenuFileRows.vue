<script setup lang="ts">
import { ContextMenu, Dialog, Menu, ScrollArea } from 'base-vui-core'
import {
  PhArrowSquareOut,
  PhCopy,
  PhDotsThree,
  PhFileImage,
  PhFilePdf,
  PhFileText,
  PhPencilSimple,
  PhTrash,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const files = ref([
  { name: 'roadmap.md', meta: 'Edited 2 hours ago', icon: PhFileText },
  { name: 'q3-report.pdf', meta: '2.4 MB', icon: PhFilePdf },
  { name: 'hero-banner.png', meta: '860 KB', icon: PhFileImage },
])
const actions = [
  { label: 'Open', icon: PhArrowSquareOut },
  { label: 'Rename', icon: PhPencilSimple },
  { label: 'Duplicate', icon: PhCopy },
]
const lastAction = ref('none')
const confirmOpen = ref(false)
const pending = ref('')

function askToDelete(name: string) {
  pending.value = name
  confirmOpen.value = true
}

function remove() {
  files.value = files.value.filter((file) => file.name !== pending.value)
  lastAction.value = `Deleted ${pending.value}`
}
</script>

<template>
  <ul class="context-menu-rows">
    <ContextMenu.Root v-for="file in files" :key="file.name">
      <ContextMenu.Trigger as="li" class="context-menu-row">
        <component :is="file.icon" :size="20" class="context-menu-row-icon" />
        <span class="context-menu-row-text">
          <span class="context-menu-row-title">{{ file.name }}</span>
          <span class="context-menu-row-meta">{{ file.meta }}</span>
        </span>
        <Menu.Root>
          <Menu.Trigger
            class="button"
            data-variant="ghost"
            data-shape="square"
            data-size="sm"
            :aria-label="`Actions for ${file.name}`"
          >
            <PhDotsThree :size="16" weight="bold" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner class="positioner" align="end" :side-offset="4">
              <Menu.Popup class="popup context-menu-popup">
                <ScrollArea.Root class="popup-scroll">
                  <ScrollArea.Viewport class="popup-viewport">
                    <Menu.Item
                      v-for="action in actions"
                      :key="action.label"
                      class="popup-item context-menu-item"
                      @click="lastAction = `${action.label} ${file.name}`"
                    >
                      <component :is="action.icon" :size="16" class="context-menu-item-icon" />
                      {{ action.label }}
                    </Menu.Item>
                    <Menu.Separator class="popup-separator" />
                    <Menu.Item
                      class="popup-item context-menu-item"
                      data-variant="danger"
                      @click="askToDelete(file.name)"
                    >
                      <PhTrash :size="16" class="context-menu-item-icon" />
                      Delete…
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
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Positioner class="positioner">
          <ContextMenu.Popup class="popup context-menu-popup">
            <ScrollArea.Root class="popup-scroll">
              <ScrollArea.Viewport class="popup-viewport">
                <ContextMenu.Item
                  v-for="action in actions"
                  :key="action.label"
                  class="popup-item context-menu-item"
                  @click="lastAction = `${action.label} ${file.name}`"
                >
                  <component :is="action.icon" :size="16" class="context-menu-item-icon" />
                  {{ action.label }}
                </ContextMenu.Item>
                <ContextMenu.Separator class="popup-separator" />
                <ContextMenu.Item
                  class="popup-item context-menu-item"
                  data-variant="danger"
                  @click="askToDelete(file.name)"
                >
                  <PhTrash :size="16" class="context-menu-item-icon" />
                  Delete…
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
  </ul>

  <Dialog.Root v-model:open="confirmOpen">
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup" data-size="sm">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Delete {{ pending }}?</Dialog.Title>
          <Dialog.Description class="dialog-description">
            The file moves to the trash and is removed for good after 30 days.
          </Dialog.Description>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <Dialog.Close class="button" data-variant="destructive" @click="remove">
            Delete
          </Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <p class="demo-readout">
    Last action: <output data-testid="file-action">{{ lastAction }}</output>
  </p>
</template>
