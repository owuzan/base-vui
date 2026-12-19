<script setup lang="ts">
import { Dialog } from 'base-vui-core'
import { PhShareNetwork } from '@phosphor-icons/vue'

interface SharedFile {
  name: string
  size: string
}

const files: SharedFile[] = [
  { name: 'Q4 report.pdf', size: '2.4 MB' },
  { name: 'Brand assets.zip', size: '18 MB' },
  { name: 'Roadmap.key', size: '6.1 MB' },
]

const shareDialog = Dialog.createHandle<SharedFile>()
</script>

<template>
  <ul class="dialog-file-list">
    <li v-for="file in files" :key="file.name" class="dialog-file">
      <span class="dialog-file-name">{{ file.name }}</span>
      <span class="dialog-file-size">{{ file.size }}</span>
      <Dialog.Trigger
        :handle="shareDialog"
        :payload="file"
        class="button"
        data-variant="ghost"
        data-shape="square"
        data-size="sm"
        :aria-label="`Share ${file.name}`"
      >
        <PhShareNetwork :size="14" />
      </Dialog.Trigger>
    </li>
  </ul>

  <Dialog.Root v-slot="{ payload }" :handle="shareDialog">
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Share {{ payload?.name }}</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Anyone with the link can download this {{ payload?.size }} file.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <label class="field">
            <span class="field-label">Invite by email</span>
            <input type="email" class="input" placeholder="name@example.com" />
          </label>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <Dialog.Close class="button" data-variant="primary">Share</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
