<script setup lang="ts">
import { AlertDialog, type AlertDialogOpenChangeDetails } from 'base-vui-core'
import { ref } from 'vue'

const open = ref(false)
const deleting = ref(false)
const deployments = ref(12)

function onOpenChange(next: boolean, details: AlertDialogOpenChangeDetails) {
  if (!next && deleting.value) details.cancel()
}

async function deleteDeployments() {
  deleting.value = true
  await new Promise((resolve) => setTimeout(resolve, 800))
  deployments.value = 0
  deleting.value = false
  open.value = false
}
</script>

<template>
  <AlertDialog.Root v-model:open="open" @open-change="onOpenChange">
    <AlertDialog.Trigger class="button" :disabled="deployments === 0">
      Delete preview deployments
    </AlertDialog.Trigger>
    <AlertDialog.Portal>
      <AlertDialog.Backdrop class="dialog-backdrop" />
      <AlertDialog.Popup class="dialog-popup">
        <div class="alert-dialog-header">
          <AlertDialog.Title class="dialog-title">
            Delete {{ deployments }} preview deployments?
          </AlertDialog.Title>
          <AlertDialog.Description class="dialog-description">
            Their URLs stop working right away. Production is not affected.
          </AlertDialog.Description>
        </div>
        <div class="dialog-footer">
          <AlertDialog.Close class="button" :disabled="deleting">Cancel</AlertDialog.Close>
          <button
            type="button"
            class="button"
            data-variant="destructive"
            :disabled="deleting"
            @click="deleteDeployments"
          >
            {{ deleting ? 'Deleting…' : 'Delete' }}
          </button>
        </div>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  </AlertDialog.Root>
  <p class="demo-readout">
    Preview deployments: <output data-testid="deployments">{{ deployments }}</output> · Dialog
    <output data-testid="deployments-open">{{ open ? 'open' : 'closed' }}</output>
  </p>
</template>
