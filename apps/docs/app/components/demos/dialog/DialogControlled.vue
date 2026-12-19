<script setup lang="ts">
import { Dialog } from 'base-vui-core'
import { ref } from 'vue'

const open = ref(false)
const saving = ref(false)
const projectName = ref('acme-storefront')
const draft = ref(projectName.value)

function onOpenChange(next: boolean) {
  if (next) draft.value = projectName.value
}

async function save() {
  saving.value = true
  await new Promise((resolve) => setTimeout(resolve, 600))
  projectName.value = draft.value.trim() || projectName.value
  saving.value = false
  open.value = false
}
</script>

<template>
  <Dialog.Root v-model:open="open" @open-change="onOpenChange">
    <Dialog.Trigger class="button">Rename project</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <form @submit.prevent="save">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Rename project</Dialog.Title>
            <Dialog.Description class="dialog-description">
              The new name is used in URLs and deploy logs.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <label class="field">
              <span class="field-label">Project name</span>
              <input v-model="draft" class="input" autocomplete="off" required />
            </label>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button" :disabled="saving">Cancel</Dialog.Close>
            <button type="submit" class="button" data-variant="primary" :disabled="saving">
              {{ saving ? 'Saving…' : 'Save' }}
            </button>
          </div>
        </form>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <p class="demo-readout">
    Project: <output data-testid="project-name">{{ projectName }}</output> · Dialog
    <output data-testid="rename-open">{{ open ? 'open' : 'closed' }}</output>
  </p>
</template>
