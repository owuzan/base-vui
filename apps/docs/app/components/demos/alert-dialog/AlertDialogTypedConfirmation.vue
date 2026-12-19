<script setup lang="ts">
import { AlertDialog } from 'base-vui-core'
import { computed, ref, useTemplateRef } from 'vue'

const repository = 'acme/storefront'
const open = ref(false)
const confirmation = ref('')
const deleted = ref(false)
const confirmInput = useTemplateRef<HTMLInputElement>('confirm-input')
const matches = computed(() => confirmation.value === repository)

function onOpenChange(next: boolean) {
  if (next) confirmation.value = ''
}

function deleteRepository() {
  if (!matches.value) return
  deleted.value = true
  open.value = false
}
</script>

<template>
  <AlertDialog.Root v-model:open="open" @open-change="onOpenChange">
    <AlertDialog.Trigger class="button" data-variant="destructive" :disabled="deleted">
      Delete repository
    </AlertDialog.Trigger>
    <AlertDialog.Portal>
      <AlertDialog.Backdrop class="dialog-backdrop" />
      <AlertDialog.Popup class="dialog-popup" :initial-focus="() => confirmInput">
        <form @submit.prevent="deleteRepository">
          <div class="dialog-header">
            <AlertDialog.Title class="dialog-title">Delete {{ repository }}?</AlertDialog.Title>
            <AlertDialog.Description class="dialog-description">
              This deletes the repository, its issues and every deployment. It cannot be undone.
            </AlertDialog.Description>
          </div>
          <div class="dialog-body">
            <label class="field">
              <span class="field-label">
                Type <strong class="alert-dialog-confirm-value">{{ repository }}</strong> to confirm
              </span>
              <input
                ref="confirm-input"
                v-model="confirmation"
                class="input"
                autocomplete="off"
                spellcheck="false"
              />
            </label>
          </div>
          <div class="dialog-footer">
            <AlertDialog.Close class="button">Cancel</AlertDialog.Close>
            <button type="submit" class="button" data-variant="destructive" :disabled="!matches">
              Delete repository
            </button>
          </div>
        </form>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  </AlertDialog.Root>
  <p class="demo-readout">
    Repository: <output data-testid="repository">{{ deleted ? 'deleted' : repository }}</output>
  </p>
</template>
