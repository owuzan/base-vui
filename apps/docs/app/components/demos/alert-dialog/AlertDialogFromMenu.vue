<script setup lang="ts">
import { AlertDialog, Menu } from 'base-vui-core'
import { PhDotsThree } from '@phosphor-icons/vue'
import { ref } from 'vue'

const member = { name: 'Grace Hopper', email: 'grace@acme.dev' }
const removeOpen = ref(false)
const removed = ref(false)
</script>

<template>
  <div class="alert-dialog-member">
    <span class="alert-dialog-avatar" aria-hidden="true">GH</span>
    <span class="alert-dialog-key-text">
      <span class="alert-dialog-key-name">{{ member.name }}</span>
      <span class="alert-dialog-key-meta">{{ removed ? 'Removed' : member.email }}</span>
    </span>
    <Menu.Root>
      <Menu.Trigger
        class="button"
        data-variant="ghost"
        data-shape="square"
        data-size="sm"
        :aria-label="`Actions for ${member.name}`"
      >
        <PhDotsThree :size="16" weight="bold" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" align="end" :side-offset="6">
          <Menu.Popup class="popup">
            <Menu.Item class="popup-item">Change role</Menu.Item>
            <Menu.Item class="popup-item">Resend invite</Menu.Item>
            <Menu.Separator class="popup-separator" />
            <Menu.Item
              class="popup-item alert-dialog-danger-item"
              :disabled="removed"
              @click="removeOpen = true"
            >
              Remove from team…
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  </div>

  <AlertDialog.Root v-model:open="removeOpen">
    <AlertDialog.Portal>
      <AlertDialog.Backdrop class="dialog-backdrop" />
      <AlertDialog.Popup class="dialog-popup">
        <div class="alert-dialog-header">
          <AlertDialog.Title class="dialog-title">Remove {{ member.name }}?</AlertDialog.Title>
          <AlertDialog.Description class="dialog-description">
            They lose access to every project in this team. You can invite them again later.
          </AlertDialog.Description>
        </div>
        <div class="dialog-footer">
          <AlertDialog.Close class="button">Cancel</AlertDialog.Close>
          <AlertDialog.Close class="button" data-variant="destructive" @click="removed = true">
            Remove
          </AlertDialog.Close>
        </div>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  </AlertDialog.Root>
</template>
