<script setup lang="ts">
import { AlertDialog } from 'base-vui-core'
import { PhKey, PhTrash } from '@phosphor-icons/vue'
import { ref } from 'vue'

interface ApiKey {
  id: string
  name: string
  lastUsed: string
}

const keys = ref<ApiKey[]>([
  { id: 'key_ci', name: 'GitHub Actions', lastUsed: 'Used 2 hours ago' },
  { id: 'key_cli', name: 'Local CLI', lastUsed: 'Used yesterday' },
  { id: 'key_zap', name: 'Zapier', lastUsed: 'Never used' },
])

const revokeDialog = AlertDialog.createHandle<ApiKey>()

function revoke(key: ApiKey | undefined) {
  keys.value = keys.value.filter((item) => item.id !== key?.id)
}
</script>

<template>
  <ul class="alert-dialog-key-list" aria-label="API keys">
    <li v-for="key in keys" :key="key.id" class="alert-dialog-key">
      <PhKey :size="16" class="alert-dialog-key-icon" />
      <span class="alert-dialog-key-text">
        <span class="alert-dialog-key-name">{{ key.name }}</span>
        <span class="alert-dialog-key-meta">{{ key.lastUsed }}</span>
      </span>
      <AlertDialog.Trigger
        :handle="revokeDialog"
        :payload="key"
        class="button"
        data-variant="ghost"
        data-shape="square"
        data-size="sm"
        :aria-label="`Revoke ${key.name}`"
      >
        <PhTrash :size="14" />
      </AlertDialog.Trigger>
    </li>
    <li v-if="keys.length === 0" class="alert-dialog-key alert-dialog-key-meta">
      No active API keys.
    </li>
  </ul>

  <AlertDialog.Root v-slot="{ payload }" :handle="revokeDialog">
    <AlertDialog.Portal>
      <AlertDialog.Backdrop class="dialog-backdrop" />
      <AlertDialog.Popup class="dialog-popup">
        <div class="alert-dialog-header">
          <AlertDialog.Title class="dialog-title">Revoke “{{ payload?.name }}”?</AlertDialog.Title>
          <AlertDialog.Description class="dialog-description">
            Requests signed with this key will be rejected. Create a new key to restore access.
          </AlertDialog.Description>
        </div>
        <div class="dialog-footer">
          <AlertDialog.Close class="button">Cancel</AlertDialog.Close>
          <AlertDialog.Close class="button" data-variant="destructive" @click="revoke(payload)">
            Revoke key
          </AlertDialog.Close>
        </div>
      </AlertDialog.Popup>
    </AlertDialog.Portal>
  </AlertDialog.Root>
</template>
