<script setup lang="ts">
import { Dialog, Select } from '@owuzan/vue-base'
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
              <Select.Positioner
                class="select-positioner"
                :align-item-with-trigger="false"
                :side-offset="6"
              >
                <Select.Popup class="select-popup">
                  <Select.List class="select-list">
                    <Select.Item
                      v-for="(label, value) in roles"
                      :key="value"
                      :value
                      class="select-item"
                    >
                      <Select.ItemText>{{ label }}</Select.ItemText>
                      <Select.ItemIndicator class="select-item-indicator">
                        <PhCheck :size="16" />
                      </Select.ItemIndicator>
                    </Select.Item>
                  </Select.List>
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
