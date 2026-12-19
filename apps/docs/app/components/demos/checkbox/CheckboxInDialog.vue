<script setup lang="ts">
import { Checkbox, Dialog } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const open = ref(false)
const confirmed = ref(false)
const keepLogs = ref(true)
const deleted = ref(false)

function onOpenChange(next: boolean) {
  if (next) confirmed.value = false
}

function remove() {
  if (!confirmed.value) return
  deleted.value = true
  open.value = false
}
</script>

<template>
  <Dialog.Root v-model:open="open" @open-change="onOpenChange">
    <Dialog.Trigger class="button" data-variant="destructive">Delete project</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <form @submit.prevent="remove">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Delete acme-storefront?</Dialog.Title>
            <Dialog.Description class="dialog-description">
              All deployments and domains of this project are removed.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <label class="checkbox-label">
              <Checkbox.Root v-model:checked="keepLogs" class="checkbox">
                <Checkbox.Indicator class="checkbox-indicator">
                  <PhCheck :size="12" weight="bold" />
                </Checkbox.Indicator>
              </Checkbox.Root>
              Keep build logs for 30 days
            </label>
            <label class="checkbox-label">
              <Checkbox.Root v-model:checked="confirmed" class="checkbox">
                <Checkbox.Indicator class="checkbox-indicator">
                  <PhCheck :size="12" weight="bold" />
                </Checkbox.Indicator>
              </Checkbox.Root>
              I understand this cannot be undone
            </label>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <button type="submit" class="button" data-variant="destructive" :disabled="!confirmed">
              Delete
            </button>
          </div>
        </form>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
  <p class="demo-readout">
    Project: <output data-testid="project-state">{{ deleted ? 'deleted' : 'active' }}</output>
    <template v-if="deleted"> · build logs {{ keepLogs ? 'kept' : 'removed' }}</template>
  </p>
</template>
