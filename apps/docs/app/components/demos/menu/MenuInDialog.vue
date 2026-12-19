<script setup lang="ts">
import { Dialog, Menu, ScrollArea, Toast, createToastManager } from 'base-vui-core'
import { PhCaretRight, PhCheck, PhDotsThree, PhLink, PhUserMinus } from '@phosphor-icons/vue'
import { ref } from 'vue'

const toasts = createToastManager()
const roles = ['Viewer', 'Editor', 'Admin']
const members = ref([
  { name: 'Ada Lovelace', email: 'ada@acme.dev', role: 'Admin' },
  { name: 'Grace Hopper', email: 'grace@acme.dev', role: 'Editor' },
  { name: 'Alan Turing', email: 'alan@acme.dev', role: 'Viewer' },
])

function copyInvite(name: string) {
  toasts.add({ title: 'Link copied', description: `Share it with ${name} to rejoin.` })
}

function remove(email: string) {
  members.value = members.value.filter((member) => member.email !== email)
}
</script>

<template>
  <Toast.Provider :toast-manager="toasts">
    <Dialog.Root>
      <Dialog.Trigger class="button">Manage members</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Members</Dialog.Title>
            <Dialog.Description class="dialog-description">
              People with access to acme-storefront.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <ul class="menu-rows">
              <li v-for="member in members" :key="member.email" class="menu-row">
                <div class="menu-row-text">
                  <span class="menu-row-title">{{ member.name }}</span>
                  <span class="menu-row-meta">{{ member.role }}</span>
                </div>
                <Menu.Root>
                  <Menu.Trigger
                    class="button menu-trigger"
                    data-variant="ghost"
                    data-shape="square"
                    data-size="sm"
                    :aria-label="`Actions for ${member.name}`"
                  >
                    <PhDotsThree :size="16" weight="bold" />
                  </Menu.Trigger>
                  <Menu.Portal>
                    <Menu.Positioner class="positioner" align="end" :side-offset="4">
                      <Menu.Popup class="popup menu-popup">
                        <ScrollArea.Root class="popup-scroll">
                          <ScrollArea.Viewport class="popup-viewport">
                            <Menu.SubmenuRoot>
                              <Menu.SubmenuTrigger
                                class="popup-item menu-item menu-submenu-trigger"
                              >
                                Change role
                                <PhCaretRight :size="14" class="menu-item-end" />
                              </Menu.SubmenuTrigger>
                              <Menu.Portal>
                                <Menu.Positioner class="positioner" :align-offset="-6">
                                  <Menu.Popup class="popup menu-popup">
                                    <ScrollArea.Root class="popup-scroll">
                                      <ScrollArea.Viewport class="popup-viewport">
                                        <Menu.RadioGroup v-model="member.role">
                                          <Menu.RadioItem
                                            v-for="role in roles"
                                            :key="role"
                                            :value="role"
                                            class="popup-item menu-item menu-check-item"
                                          >
                                            <Menu.RadioItemIndicator
                                              class="menu-check-indicator"
                                              keep-mounted
                                            >
                                              <PhCheck :size="16" />
                                            </Menu.RadioItemIndicator>
                                            <span class="menu-check-label">{{ role }}</span>
                                          </Menu.RadioItem>
                                        </Menu.RadioGroup>
                                      </ScrollArea.Viewport>
                                      <ScrollArea.Scrollbar class="scrollbar">
                                        <ScrollArea.Thumb class="scrollbar-thumb" />
                                      </ScrollArea.Scrollbar>
                                    </ScrollArea.Root>
                                  </Menu.Popup>
                                </Menu.Positioner>
                              </Menu.Portal>
                            </Menu.SubmenuRoot>
                            <Menu.Item
                              class="popup-item menu-item"
                              @click="copyInvite(member.name)"
                            >
                              <PhLink :size="16" class="menu-item-icon" />
                              Copy invite link
                            </Menu.Item>
                            <Menu.Separator class="popup-separator" />
                            <Menu.Item
                              class="popup-item menu-item"
                              data-variant="danger"
                              @click="remove(member.email)"
                            >
                              <PhUserMinus :size="16" class="menu-item-icon" />
                              Remove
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
              </li>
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
