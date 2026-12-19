<script setup lang="ts">
import { Dialog } from 'base-vui'
import { ref } from 'vue'

const members = ref(['Ada Lovelace', 'Grace Hopper'])
const inviteOpen = ref(false)
const email = ref('')

function invite() {
  const address = email.value.trim()
  if (address) members.value.push(address)
  email.value = ''
  inviteOpen.value = false
}
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Manage team</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup dialog-stack-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Team members</Dialog.Title>
          <Dialog.Description class="dialog-description">
            {{ members.length }} people can deploy this project.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <ul class="dialog-member-list">
            <li v-for="member in members" :key="member" class="dialog-member">{{ member }}</li>
          </ul>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Done</Dialog.Close>
          <Dialog.Root v-model:open="inviteOpen">
            <Dialog.Trigger class="button" data-variant="primary">Invite member</Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Popup class="dialog-popup dialog-stack-popup" data-size="sm">
                <form @submit.prevent="invite">
                  <div class="dialog-header">
                    <Dialog.Title class="dialog-title">Invite member</Dialog.Title>
                    <Dialog.Description class="dialog-description">
                      They get an email with a link to join.
                    </Dialog.Description>
                  </div>
                  <div class="dialog-body">
                    <label class="field">
                      <span class="field-label">Email</span>
                      <input
                        v-model="email"
                        type="email"
                        class="input"
                        placeholder="name@example.com"
                        required
                      />
                    </label>
                  </div>
                  <div class="dialog-footer">
                    <Dialog.Close class="button">Cancel</Dialog.Close>
                    <button type="submit" class="button" data-variant="primary">Send invite</button>
                  </div>
                </form>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
