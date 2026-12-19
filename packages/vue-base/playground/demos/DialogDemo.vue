<script setup lang="ts">
import { ref } from 'vue'
import { Dialog } from 'base-vui-core'

const controlledOpen = ref(false)
const lastReason = ref('')
const handle = Dialog.createHandle<{ name: string }>()
const heldRoot = ref<Dialog.DialogRootActions | null>(null)

// Simulates an external (e.g. JS-driven) exit animation that ends the closing phase itself.
function holdUnmount(open: boolean, details: Dialog.DialogOpenChangeDetails) {
  if (open) return
  details.preventUnmountOnClose()
  setTimeout(() => heldRoot.value?.unmount(), 600)
}

function onOpenChange(open: boolean, details: Dialog.DialogOpenChangeDetails) {
  lastReason.value = `${open ? 'open' : 'close'}: ${details.reason}`
}
</script>

<template>
  <section class="demo-section">
    <h3>Basic</h3>
    <Dialog.Root @open-change="onOpenChange">
      <Dialog.Trigger class="btn">Open dialog</Dialog.Trigger>
      <Dialog.Portal class="dialog-portal">
        <Dialog.Backdrop class="backdrop" />
        <Dialog.Popup class="popup">
          <Dialog.Title class="title">Notifications</Dialog.Title>
          <Dialog.Description>You are all caught up. Good job!</Dialog.Description>
          <div class="actions">
            <Dialog.Close class="btn">Close</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="hint">Last change: {{ lastReason || 'none' }}</p>
  </section>

  <section class="demo-section">
    <h3>Nested dialogs</h3>
    <Dialog.Root>
      <Dialog.Trigger class="btn">Edit profile</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="backdrop" />
        <Dialog.Popup class="popup">
          <Dialog.Title class="title">Edit profile</Dialog.Title>
          <label class="field">Name <input value="Ada Lovelace" /></label>
          <div class="actions">
            <Dialog.Root>
              <Dialog.Trigger class="btn">Change avatar</Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Popup class="popup">
                  <Dialog.Title class="title">Change avatar</Dialog.Title>
                  <Dialog.Description
                    >Escape or a click outside closes only this one.</Dialog.Description
                  >
                  <div class="actions"><Dialog.Close class="btn">Done</Dialog.Close></div>
                </Dialog.Popup>
              </Dialog.Portal>
            </Dialog.Root>
            <Dialog.Close class="btn">Save</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </section>

  <section class="demo-section">
    <h3>Controlled, non-modal</h3>
    <div class="demo-row">
      <button class="btn" type="button" @click="controlledOpen = true">Open from outside</button>
      <span class="hint">State: {{ controlledOpen ? 'open' : 'closed' }}</span>
    </div>
    <Dialog.Root v-model:open="controlledOpen" :modal="false">
      <Dialog.Portal>
        <Dialog.Popup class="popup popup-corner">
          <Dialog.Title class="title">Non-modal</Dialog.Title>
          <Dialog.Description>The page behind stays interactive.</Dialog.Description>
          <div class="actions"><Dialog.Close class="btn">Close</Dialog.Close></div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </section>

  <section class="demo-section">
    <h3>Detached triggers with payload</h3>
    <div class="demo-row">
      <Dialog.Trigger class="btn" :handle="handle" :payload="{ name: 'Ada' }">Ada</Dialog.Trigger>
      <Dialog.Trigger class="btn" :handle="handle" :payload="{ name: 'Grace' }"
        >Grace</Dialog.Trigger
      >
      <button class="btn" type="button" @click="handle.openWithPayload({ name: 'imperative' })">
        handle.openWithPayload()
      </button>
    </div>
    <Dialog.Root v-slot="{ payload }" :handle="handle">
      <Dialog.Portal>
        <Dialog.Backdrop class="backdrop" />
        <Dialog.Viewport class="viewport">
          <Dialog.Popup class="popup popup-static">
            <Dialog.Title class="title">
              Hello {{ (payload as { name: string } | undefined)?.name }}
            </Dialog.Title>
            <div class="actions"><Dialog.Close class="btn">Close</Dialog.Close></div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  </section>

  <section class="demo-section">
    <h3>preventUnmountOnClose + unmount action</h3>
    <p class="hint">The closed popup stays for 600ms until the Root's unmount() action runs.</p>
    <Dialog.Root ref="heldRoot" @open-change="holdUnmount">
      <Dialog.Trigger class="btn">Open</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup class="popup popup-corner held">
          <Dialog.Title class="title">Held close</Dialog.Title>
          <div class="actions"><Dialog.Close class="btn">Close</Dialog.Close></div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </section>
</template>

<style scoped>
:global(.dialog-portal) {
  isolation: isolate;
}
.held[data-closed] {
  opacity: 0.4;
}
.btn {
  height: 32px;
  padding: 0 12px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
.btn[data-popup-open] {
  background: #eef2ff;
}
.hint {
  color: #666;
  font-size: 13px;
}
.backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.3);
  transition: opacity 150ms;
}
.backdrop[data-starting-style],
.backdrop[data-ending-style] {
  opacity: 0;
}
.viewport {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
}
.popup {
  position: fixed;
  top: 50%;
  left: 50%;
  width: 360px;
  padding: 20px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.2);
  transform: translate(-50%, -50%) scale(calc(1 - 0.05 * var(--nested-dialogs)));
  translate: 0 calc(-16px * var(--nested-dialogs));
  transition:
    opacity 150ms,
    transform 150ms,
    translate 150ms;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.95);
}
.popup[data-nested-dialog-open]::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: rgb(0 0 0 / 0.05);
}
.popup-corner {
  top: auto;
  left: auto;
  right: 24px;
  bottom: 24px;
  transform: none;
}
.popup-static {
  position: static;
  transform: none;
}
.title {
  margin: 0 0 8px;
  font-size: 18px;
}
.field {
  display: flex;
  gap: 8px;
  align-items: center;
}
.actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
