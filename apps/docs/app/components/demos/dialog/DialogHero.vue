<script setup lang="ts">
import { Dialog } from 'base-vui-core'
import { PhX } from '@phosphor-icons/vue'
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Edit profile</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Edit profile</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Your name and handle are visible to everyone in the workspace.
          </Dialog.Description>
        </div>
        <Dialog.Close
          class="button dialog-close"
          data-variant="ghost"
          data-shape="square"
          data-size="sm"
          aria-label="Close"
        >
          <PhX :size="16" />
        </Dialog.Close>
        <div class="dialog-body">
          <label class="field">
            <span class="field-label">Name</span>
            <input class="input" value="Ada Lovelace" autocomplete="name" />
          </label>
          <label class="field">
            <span class="field-label">Handle</span>
            <input class="input" value="@ada" autocomplete="off" />
          </label>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <Dialog.Close class="button" data-variant="primary">Save changes</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
