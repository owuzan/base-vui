<script setup lang="ts">
import { Drawer } from 'base-vui-core'
import { PhCaretRight } from '@phosphor-icons/vue'

const sessions = [
  { device: 'MacBook Pro', place: 'Istanbul', seen: 'Now' },
  { device: 'iPhone 16', place: 'Istanbul', seen: '2h ago' },
  { device: 'Firefox on Windows', place: 'Ankara', seen: '3d ago' },
]
</script>

<template>
  <Drawer.Root>
    <Drawer.Trigger class="button">Account</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop class="drawer-backdrop" />
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-sheet drawer-stack">
          <div class="drawer-handle" />
          <Drawer.Content class="drawer-content">
            <div class="drawer-heading">
              <Drawer.Title class="drawer-title">Account</Drawer.Title>
              <Drawer.Description class="drawer-description">
                Signed in as ada@example.com.
              </Drawer.Description>
            </div>
            <Drawer.Root>
              <Drawer.Trigger class="button"> Security <PhCaretRight :size="14" /> </Drawer.Trigger>
              <Drawer.Portal>
                <Drawer.Viewport>
                  <Drawer.Popup class="drawer-sheet drawer-stack">
                    <div class="drawer-handle" />
                    <Drawer.Content class="drawer-content">
                      <div class="drawer-heading">
                        <Drawer.Title class="drawer-title">Active sessions</Drawer.Title>
                        <Drawer.Description class="drawer-description">
                          Devices that are signed in to your account.
                        </Drawer.Description>
                      </div>
                      <ul class="drawer-list">
                        <li
                          v-for="session in sessions"
                          :key="session.device"
                          class="drawer-list-item"
                        >
                          {{ session.device }}
                          <span class="drawer-list-meta"
                            >{{ session.place }}, {{ session.seen }}</span
                          >
                        </li>
                      </ul>
                      <Drawer.Root>
                        <Drawer.Trigger class="button" data-variant="destructive">
                          Sign out other devices
                        </Drawer.Trigger>
                        <Drawer.Portal>
                          <Drawer.Viewport>
                            <Drawer.Popup class="drawer-sheet drawer-stack">
                              <div class="drawer-handle" />
                              <Drawer.Content class="drawer-content">
                                <div class="drawer-heading">
                                  <Drawer.Title class="drawer-title"
                                    >Sign out 2 devices?</Drawer.Title
                                  >
                                  <Drawer.Description class="drawer-description">
                                    They need your password to sign in again.
                                  </Drawer.Description>
                                </div>
                                <div class="drawer-actions">
                                  <Drawer.Close class="button">Cancel</Drawer.Close>
                                  <Drawer.Close class="button" data-variant="destructive">
                                    Sign out
                                  </Drawer.Close>
                                </div>
                              </Drawer.Content>
                            </Drawer.Popup>
                          </Drawer.Viewport>
                        </Drawer.Portal>
                      </Drawer.Root>
                    </Drawer.Content>
                  </Drawer.Popup>
                </Drawer.Viewport>
              </Drawer.Portal>
            </Drawer.Root>
          </Drawer.Content>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
</template>
