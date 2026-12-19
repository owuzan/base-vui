<script setup lang="ts">
import { Dialog, Menu, ScrollArea } from 'base-vui-core'
import { PhCaretDown, PhGear, PhTrash } from '@phosphor-icons/vue'
import { ref } from 'vue'

const confirmOpen = ref(false)
const status = ref('active')
</script>

<template>
  <Menu.Root>
    <Menu.Trigger class="button menu-trigger">
      Project
      <PhCaretDown :size="14" class="menu-trigger-icon" />
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" :side-offset="6">
        <Menu.Popup class="popup menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <Menu.Item class="popup-item menu-item">
                <PhGear :size="16" class="menu-item-icon" />
                Settings
              </Menu.Item>
              <Menu.Item
                class="popup-item menu-item"
                data-variant="danger"
                @click="confirmOpen = true"
              >
                <PhTrash :size="16" class="menu-item-icon" />
                Delete project…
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

  <Dialog.Root v-model:open="confirmOpen">
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup" data-size="sm">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Delete project?</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Deployments and domains of acme-storefront are removed for good.
          </Dialog.Description>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <Dialog.Close class="button" data-variant="destructive" @click="status = 'deleted'">
            Delete
          </Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <p class="demo-readout">
    Status: <output data-testid="project-status">{{ status }}</output>
  </p>
</template>
