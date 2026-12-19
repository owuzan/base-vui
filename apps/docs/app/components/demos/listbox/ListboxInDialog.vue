<script setup lang="ts">
import { Dialog, Listbox } from 'base-vui-core'
import { PhCheck, PhFolderSimple } from '@phosphor-icons/vue'
import { ref } from 'vue'

const folders = ['Inbox', 'Design reviews', 'Invoices', 'Contracts', 'Archive']
const open = ref(false)
const folder = ref<string | null>(null)
const location = ref('Inbox')

function move() {
  if (folder.value) location.value = folder.value
  open.value = false
}
</script>

<template>
  <Dialog.Root v-model:open="open" @open-change="(isOpen) => isOpen && (folder = null)">
    <Dialog.Trigger class="button">Move file</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Move “Q3 report.pdf”</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Choose the folder to move the file into.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <Listbox.Root v-model="folder">
            <Listbox.List class="listbox-list" aria-label="Folders">
              <Listbox.Item
                v-for="name in folders"
                :key="name"
                :value="name"
                :disabled="name === location"
                class="listbox-item listbox-file-item"
              >
                <PhFolderSimple :size="18" class="listbox-file-icon" />
                <span class="listbox-item-title">{{ name }}</span>
                <span v-if="name === location" class="listbox-item-trailing">Current</span>
                <Listbox.ItemIndicator class="listbox-item-indicator">
                  <PhCheck :size="16" />
                </Listbox.ItemIndicator>
              </Listbox.Item>
            </Listbox.List>
          </Listbox.Root>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <button
            type="button"
            class="button"
            data-variant="primary"
            :disabled="!folder"
            @click="move"
          >
            Move
          </button>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <p class="demo-readout">
    Location: <output data-testid="location">{{ location }}</output>
  </p>
</template>
