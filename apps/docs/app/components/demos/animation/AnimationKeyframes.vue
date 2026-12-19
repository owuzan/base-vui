<script setup lang="ts">
import { Dialog } from 'base-vui-core'
import { ref } from 'vue'

const settled = ref('closed')
</script>

<template>
  <Dialog.Root @open-change-complete="(open) => (settled = open ? 'open' : 'closed')">
    <Dialog.Trigger class="button">Release notes</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="animation-dialog">
        <Dialog.Title class="animation-dialog-title">Version 2.4</Dialog.Title>
        <Dialog.Description class="animation-dialog-description">
          Preview deployments for every pull request, faster cold starts and audit log export.
        </Dialog.Description>
        <div class="animation-dialog-footer">
          <Dialog.Close class="button" data-variant="primary">Got it</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <p class="demo-readout">
    Finished animating: <output data-testid="animation-dialog-settled">{{ settled }}</output>
  </p>
</template>
