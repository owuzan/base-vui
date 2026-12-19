<script setup lang="ts">
import { AlertDialog, Switch, type SwitchRootChangeEventDetails } from 'base-vui'
import { ref } from 'vue'

const publicAccess = ref(true)
const confirming = ref(false)

function onCheckedChange(checked: boolean, details: SwitchRootChangeEventDetails) {
  if (checked) return
  details.cancel()
  confirming.value = true
}

function makePrivate() {
  publicAccess.value = false
  confirming.value = false
}
</script>

<template>
  <label class="switch-label">
    <Switch.Root v-model:checked="publicAccess" class="switch" @checked-change="onCheckedChange">
      <Switch.Thumb class="switch-thumb" />
    </Switch.Root>
    Public access
  </label>
  <AlertDialog.Root v-model:open="confirming">
    <AlertDialog.Portal>
      <AlertDialog.Backdrop class="dialog-backdrop" />
      <AlertDialog.Popup class="dialog-popup">
        <div class="dialog-header switch-dialog-header">
          <AlertDialog.Title class="dialog-title">Make the docs private?</AlertDialog.Title>
          <AlertDialog.Description class="dialog-description">
            Visitors without an Acme account lose access, and shared links stop working.
          </AlertDialog.Description>
        </div>
        <div class="dialog-footer">
          <AlertDialog.Close class="button">Keep public</AlertDialog.Close>
          <button type="button" class="button" data-variant="destructive" @click="makePrivate">
            Make private
          </button>
        </div>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  </AlertDialog.Root>
  <p class="demo-readout">
    Docs are <output data-testid="docs-access">{{ publicAccess ? 'public' : 'private' }}</output>
  </p>
</template>
