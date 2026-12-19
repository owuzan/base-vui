<script setup lang="ts">
import { Dialog } from 'base-vui'
import { PhX } from '@phosphor-icons/vue'
import { ref, useTemplateRef } from 'vue'

const notes = ref(['Rotate the staging API keys'])
const draft = ref('')
const noteInput = useTemplateRef<HTMLTextAreaElement>('note-input')
const noteList = useTemplateRef<HTMLElement>('note-list')

function addNote() {
  if (draft.value.trim()) notes.value.push(draft.value.trim())
  draft.value = ''
}
</script>

<template>
  <div class="dialog-notes">
    <ul ref="note-list" class="dialog-notes-list" tabindex="-1" aria-label="Notes">
      <li v-for="note in notes" :key="note">{{ note }}</li>
    </ul>
    <Dialog.Root>
      <Dialog.Trigger class="button">Add note</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup
          class="dialog-popup"
          :initial-focus="() => noteInput"
          :final-focus="() => noteList"
        >
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Add note</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Notes are shared with everyone on the project.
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
              <span class="field-label">Note</span>
              <textarea ref="note-input" v-model="draft" class="input dialog-textarea" rows="3" />
            </label>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <Dialog.Close class="button" data-variant="primary" @click="addNote">
              Add note
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </div>
</template>
