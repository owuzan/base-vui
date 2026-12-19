<script setup lang="ts">
import { CSPProvider, PasswordField, ScrollArea } from 'base-vui'
import { PhDesktop, PhDeviceMobile, PhEye, PhEyeSlash } from '@phosphor-icons/vue'
import { useId } from 'vue'

// The per-request nonce your server also sends in its Content-Security-Policy header.
const nonce = 'r4Nd0m-PeR-ReQuEsT'

const sessions = [
  { device: 'MacBook Pro', place: 'Berlin, Germany', seen: 'Active now', mobile: false },
  { device: 'iPhone 16', place: 'Berlin, Germany', seen: '2 hours ago', mobile: true },
  { device: 'Windows PC', place: 'Lisbon, Portugal', seen: 'Yesterday', mobile: false },
  { device: 'Pixel 9', place: 'Madrid, Spain', seen: '3 days ago', mobile: true },
  { device: 'iPad Air', place: 'Paris, France', seen: 'Last week', mobile: true },
]

const passwordId = useId()
</script>

<template>
  <CSPProvider :nonce="nonce">
    <form class="csp-provider-card" @submit.prevent>
      <ScrollArea.Root class="scroll-area csp-provider-sessions">
        <ScrollArea.Viewport class="scroll-area-viewport" aria-label="Signed-in devices">
          <ScrollArea.Content>
            <ul class="csp-provider-list">
              <li v-for="session in sessions" :key="session.device" class="csp-provider-row">
                <PhDeviceMobile v-if="session.mobile" :size="18" aria-hidden="true" />
                <PhDesktop v-else :size="18" aria-hidden="true" />
                <span class="csp-provider-device">
                  {{ session.device }}
                  <span class="csp-provider-muted">{{ session.place }}</span>
                </span>
                <span class="csp-provider-muted">{{ session.seen }}</span>
              </li>
            </ul>
          </ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar class="scrollbar">
          <ScrollArea.Thumb class="scrollbar-thumb" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
      <div class="field">
        <label :for="passwordId" class="field-label">Confirm with your password</label>
        <PasswordField.Root :id="passwordId">
          <PasswordField.Group class="csp-provider-password">
            <PasswordField.Input
              class="csp-provider-password-input"
              autocomplete="current-password"
            />
            <PasswordField.Toggle class="csp-provider-password-toggle" aria-label="Show password">
              <PasswordField.ToggleIndicator match="off"
                ><PhEyeSlash :size="18"
              /></PasswordField.ToggleIndicator>
              <PasswordField.ToggleIndicator match="on"
                ><PhEye :size="18"
              /></PasswordField.ToggleIndicator>
            </PasswordField.Toggle>
          </PasswordField.Group>
        </PasswordField.Root>
      </div>
      <button type="submit" class="button" data-variant="destructive">
        Sign out other devices
      </button>
    </form>
  </CSPProvider>
</template>
