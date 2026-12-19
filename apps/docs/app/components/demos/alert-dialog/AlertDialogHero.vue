<script setup lang="ts">
import { AlertDialog } from 'base-vui-core'
</script>

<template>
  <AlertDialog.Root>
    <AlertDialog.Trigger class="button" data-variant="destructive">
      Discard draft
    </AlertDialog.Trigger>
    <AlertDialog.Portal>
      <AlertDialog.Backdrop class="dialog-backdrop" />
      <AlertDialog.Popup class="dialog-popup">
        <div class="alert-dialog-header">
          <AlertDialog.Title class="dialog-title">Discard draft?</AlertDialog.Title>
          <AlertDialog.Description class="dialog-description">
            You can’t undo this action. The draft and its attachments will be deleted.
          </AlertDialog.Description>
        </div>
        <div class="dialog-footer">
          <AlertDialog.Close class="button">Cancel</AlertDialog.Close>
          <AlertDialog.Close class="button" data-variant="destructive">Discard</AlertDialog.Close>
        </div>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  </AlertDialog.Root>
</template>
