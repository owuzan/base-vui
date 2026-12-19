<script setup lang="ts">
import { ContextMenu, Dialog, ScrollArea, Toast, createToastManager } from 'base-vui-core'
import { PhArrowsOutCardinal, PhCaretRight, PhCheck, PhLink, PhTrash } from '@phosphor-icons/vue'
import { ref } from 'vue'

const toasts = createToastManager()
const statuses = ['Backlog', 'In progress', 'Done']
const tasks = ref([
  { id: 'ENG-142', title: 'Rotate API keys', status: 'In progress' },
  { id: 'ENG-147', title: 'Fix flaky upload test', status: 'Backlog' },
  { id: 'ENG-151', title: 'Ship dark mode', status: 'Done' },
])

function copyLink(id: string) {
  toasts.add({ title: 'Link copied', description: `Anyone in the team can open ${id}.` })
}

function remove(id: string) {
  tasks.value = tasks.value.filter((task) => task.id !== id)
}
</script>

<template>
  <Toast.Provider :toast-manager="toasts">
    <Dialog.Root>
      <Dialog.Trigger class="button">Open sprint</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Sprint 24</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Right click or long press a task for its actions.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <ul class="context-menu-rows">
              <ContextMenu.Root v-for="task in tasks" :key="task.id">
                <ContextMenu.Trigger as="li" class="context-menu-row">
                  <span class="context-menu-row-text">
                    <span class="context-menu-row-title">{{ task.title }}</span>
                    <span class="context-menu-row-meta">{{ task.id }}</span>
                  </span>
                  <span class="badge">{{ task.status }}</span>
                </ContextMenu.Trigger>
                <ContextMenu.Portal>
                  <ContextMenu.Positioner class="positioner">
                    <ContextMenu.Popup class="popup context-menu-popup">
                      <ScrollArea.Root class="popup-scroll">
                        <ScrollArea.Viewport class="popup-viewport">
                          <ContextMenu.SubmenuRoot>
                            <ContextMenu.SubmenuTrigger
                              class="popup-item context-menu-item context-menu-submenu-trigger"
                            >
                              <PhArrowsOutCardinal :size="16" class="context-menu-item-icon" />
                              Move to
                              <PhCaretRight :size="14" class="context-menu-item-end" />
                            </ContextMenu.SubmenuTrigger>
                            <ContextMenu.Portal>
                              <ContextMenu.Positioner class="positioner" :align-offset="-6">
                                <ContextMenu.Popup class="popup context-menu-popup">
                                  <ScrollArea.Root class="popup-scroll">
                                    <ScrollArea.Viewport class="popup-viewport">
                                      <ContextMenu.RadioGroup v-model="task.status">
                                        <ContextMenu.RadioItem
                                          v-for="status in statuses"
                                          :key="status"
                                          :value="status"
                                          class="popup-item context-menu-item context-menu-check-item"
                                        >
                                          <ContextMenu.RadioItemIndicator
                                            class="context-menu-check-indicator"
                                            keep-mounted
                                          >
                                            <PhCheck :size="16" />
                                          </ContextMenu.RadioItemIndicator>
                                          <span class="context-menu-check-label">{{ status }}</span>
                                        </ContextMenu.RadioItem>
                                      </ContextMenu.RadioGroup>
                                    </ScrollArea.Viewport>
                                    <ScrollArea.Scrollbar class="scrollbar">
                                      <ScrollArea.Thumb class="scrollbar-thumb" />
                                    </ScrollArea.Scrollbar>
                                  </ScrollArea.Root>
                                </ContextMenu.Popup>
                              </ContextMenu.Positioner>
                            </ContextMenu.Portal>
                          </ContextMenu.SubmenuRoot>
                          <ContextMenu.Item
                            class="popup-item context-menu-item"
                            @click="copyLink(task.id)"
                          >
                            <PhLink :size="16" class="context-menu-item-icon" />
                            Copy link
                          </ContextMenu.Item>
                          <ContextMenu.Separator class="popup-separator" />
                          <ContextMenu.Item
                            class="popup-item context-menu-item"
                            data-variant="danger"
                            @click="remove(task.id)"
                          >
                            <PhTrash :size="16" class="context-menu-item-icon" />
                            Delete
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
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Done</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>

    <ToastStack />
  </Toast.Provider>
</template>
