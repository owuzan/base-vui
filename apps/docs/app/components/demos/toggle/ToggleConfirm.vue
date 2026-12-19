<script setup lang="ts">
import { AlertDialog, Toggle, type ToggleChangeEventDetails } from 'base-vui'
import { PhGlobeHemisphereWest } from '@phosphor-icons/vue'
import { ref } from 'vue'

const shared = ref(false)
const confirmOpen = ref(false)

function onPressedChange(pressed: boolean, details: ToggleChangeEventDetails) {
  if (pressed) {
    details.cancel()
    confirmOpen.value = true
  }
}

function share() {
  shared.value = true
  confirmOpen.value = false
}
</script>

<template>
  <div class="toggle-stack">
    <Toggle
      v-model:pressed="shared"
      class="toggle toggle-outline"
      @pressed-change="onPressedChange"
    >
      <PhGlobeHemisphereWest :size="16" />
      Public link
    </Toggle>
    <p class="demo-readout">
      <output data-testid="sharing">
        {{ shared ? 'Anyone with the link can view' : 'Only invited people can view' }}
      </output>
    </p>
    <AlertDialog.Root v-model:open="confirmOpen">
      <AlertDialog.Portal>
        <AlertDialog.Backdrop class="dialog-backdrop" />
        <AlertDialog.Popup class="dialog-popup">
          <div class="dialog-header toggle-dialog-header">
            <AlertDialog.Title class="dialog-title">Make the report public?</AlertDialog.Title>
            <AlertDialog.Description class="dialog-description">
              Anyone with the link can view Q3 revenue, including people outside your team.
            </AlertDialog.Description>
          </div>
          <div class="dialog-footer">
            <AlertDialog.Close class="button">Keep private</AlertDialog.Close>
            <button type="button" class="button" data-variant="primary" @click="share">
              Share publicly
            </button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  </div>
</template>
