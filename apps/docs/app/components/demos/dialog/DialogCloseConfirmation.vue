<script setup lang="ts">
import { AlertDialog, Dialog, type DialogOpenChangeDetails } from 'base-vui'
import { ref } from 'vue'

const open = ref(false)
const confirmOpen = ref(false)
const message = ref('')

function onOpenChange(next: boolean, details: DialogOpenChangeDetails) {
  if (!next && message.value.trim()) {
    details.cancel()
    confirmOpen.value = true
  }
}

function discard() {
  message.value = ''
  confirmOpen.value = false
  open.value = false
}

function send() {
  message.value = ''
  open.value = false
}
</script>

<template>
  <Dialog.Root v-model:open="open" @open-change="onOpenChange">
    <Dialog.Trigger class="button">Write feedback</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup dialog-stack-popup">
        <form @submit.prevent="send">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Send feedback</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Tell us what works and what does not.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <label class="field">
              <span class="field-label">Message</span>
              <textarea
                v-model="message"
                class="input dialog-textarea"
                rows="4"
                placeholder="The deploy log is hard to read on mobile…"
                required
              />
            </label>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <button type="submit" class="button" data-variant="primary">Send</button>
          </div>
        </form>
        <AlertDialog.Root v-model:open="confirmOpen">
          <AlertDialog.Portal>
            <AlertDialog.Popup class="dialog-popup" data-size="sm">
              <div class="dialog-header dialog-alert-header">
                <AlertDialog.Title class="dialog-title">Discard feedback?</AlertDialog.Title>
                <AlertDialog.Description class="dialog-description">
                  Your message will be lost.
                </AlertDialog.Description>
              </div>
              <div class="dialog-footer">
                <AlertDialog.Close class="button">Keep editing</AlertDialog.Close>
                <button type="button" class="button" data-variant="destructive" @click="discard">
                  Discard
                </button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
