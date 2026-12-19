<script setup lang="ts">
import { Dialog, ScrollArea, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const roles = { viewer: 'Viewer', editor: 'Editor', admin: 'Admin' }
const role = ref('viewer')
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Invite teammate</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Invite teammate</Dialog.Title>
          <Dialog.Description class="dialog-description">
            They get an email with a link to join.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <Select.Root v-model="role" :items="roles">
            <Select.Trigger class="select-trigger" aria-label="Role">
              <Select.Value class="select-value" />
              <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner class="positioner">
                <Select.Popup class="popup select-popup">
                  <ScrollArea.Root class="popup-scroll">
                    <Select.List as-child>
                      <ScrollArea.Viewport class="popup-viewport">
                        <Select.Item
                          v-for="(label, value) in roles"
                          :key="value"
                          :value
                          class="popup-item"
                        >
                          <Select.ItemText>{{ label }}</Select.ItemText>
                          <Select.ItemIndicator class="popup-item-indicator">
                            <PhCheck :size="16" />
                          </Select.ItemIndicator>
                        </Select.Item>
                      </ScrollArea.Viewport>
                    </Select.List>
                    <ScrollArea.Scrollbar class="scrollbar">
                      <ScrollArea.Thumb class="scrollbar-thumb" />
                    </ScrollArea.Scrollbar>
                  </ScrollArea.Root>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <Dialog.Close class="button" data-variant="primary">Send invite</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
