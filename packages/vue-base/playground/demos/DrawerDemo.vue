<script setup lang="ts">
import { ref } from 'vue'
import { Drawer } from 'base-vui-core'

const snapPoint = ref<Drawer.DrawerSnapPoint | null>(0.4)
const lastReason = ref('')
const menuDrawer = Drawer.createHandle<string>()
const message = ref('')
const sent = ref('')

function onOpenChange(open: boolean, details: Drawer.DrawerOpenChangeDetails) {
  lastReason.value = `${open ? 'open' : 'close'}: ${details.reason}`
}
</script>

<template>
  <Drawer.Provider>
    <Drawer.IndentBackground class="indent-bg" />
    <Drawer.Indent class="indent">
      <section class="demo-section">
        <h3>Bottom sheet (swipe down to dismiss)</h3>
        <Drawer.Root @open-change="onOpenChange">
          <Drawer.Trigger class="btn">Open drawer</Drawer.Trigger>
          <Drawer.Portal class="drawer-portal">
            <Drawer.Backdrop class="backdrop" />
            <Drawer.Viewport>
              <Drawer.Popup class="sheet">
                <div class="handle" />
                <Drawer.Content>
                  <Drawer.Title class="title">Notifications</Drawer.Title>
                  <Drawer.Description>Drag the sheet down or press Escape.</Drawer.Description>
                  <Drawer.Root>
                    <Drawer.Trigger class="btn">Open nested</Drawer.Trigger>
                    <Drawer.Portal>
                      <Drawer.Viewport>
                        <Drawer.Popup class="sheet nested">
                          <div class="handle" />
                          <Drawer.Title class="title">Nested drawer</Drawer.Title>
                          <Drawer.Close class="btn">Close</Drawer.Close>
                        </Drawer.Popup>
                      </Drawer.Viewport>
                    </Drawer.Portal>
                  </Drawer.Root>
                  <Drawer.Close class="btn">Close</Drawer.Close>
                </Drawer.Content>
              </Drawer.Popup>
            </Drawer.Viewport>
          </Drawer.Portal>
        </Drawer.Root>
        <p class="hint">Last change: {{ lastReason || 'none' }}</p>
      </section>

      <section class="demo-section">
        <h3>Snap points</h3>
        <Drawer.Root v-model:snap-point="snapPoint" :snap-points="[0.4, 1]">
          <Drawer.Trigger class="btn">Open with snap points</Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Backdrop class="backdrop" />
            <Drawer.Viewport>
              <Drawer.Popup class="sheet tall">
                <div class="handle" />
                <Drawer.Title class="title">Snap point: {{ snapPoint }}</Drawer.Title>
                <Drawer.Description>Drag up to expand.</Drawer.Description>
              </Drawer.Popup>
            </Drawer.Viewport>
          </Drawer.Portal>
        </Drawer.Root>
      </section>

      <section class="demo-section">
        <h3>Side drawer</h3>
        <Drawer.Root swipe-direction="right">
          <Drawer.Trigger class="btn">Open side drawer</Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Backdrop class="backdrop" />
            <Drawer.Viewport>
              <Drawer.Popup class="side">
                <Drawer.Title class="title">Settings</Drawer.Title>
                <Drawer.Close class="btn">Close</Drawer.Close>
              </Drawer.Popup>
            </Drawer.Viewport>
          </Drawer.Portal>
        </Drawer.Root>
      </section>

      <section class="demo-section">
        <h3>Form with the virtual keyboard</h3>
        <Drawer.VirtualKeyboardProvider v-slot="{ inset }">
          <Drawer.Root>
            <Drawer.Trigger class="btn">Open form drawer</Drawer.Trigger>
            <Drawer.Portal>
              <Drawer.Backdrop class="backdrop" />
              <Drawer.Viewport class="keyboard-viewport">
                <Drawer.Popup class="sheet keyboard-sheet">
                  <div class="handle" />
                  <Drawer.Content>
                    <Drawer.Title class="title">Reply</Drawer.Title>
                    <label class="field-label">
                      Message
                      <input v-model="message" class="field-input" data-testid="drawer-message" />
                    </label>
                    <Drawer.Close class="btn" @click="sent = message">Send</Drawer.Close>
                  </Drawer.Content>
                </Drawer.Popup>
              </Drawer.Viewport>
            </Drawer.Portal>
          </Drawer.Root>
          <p class="hint" data-testid="keyboard-inset">Keyboard inset: {{ inset }}px</p>
        </Drawer.VirtualKeyboardProvider>
        <p class="hint">Sent: {{ sent || 'nothing' }}</p>
      </section>

      <section class="demo-section">
        <h3>Detached triggers and handle</h3>
        <div class="demo-row">
          <Drawer.Trigger class="btn" :handle="menuDrawer" payload="Inbox">Inbox</Drawer.Trigger>
          <Drawer.Trigger class="btn" :handle="menuDrawer" payload="Archive"
            >Archive</Drawer.Trigger
          >
          <button class="btn" type="button" @click="menuDrawer.openWithPayload('Drafts')">
            handle.openWithPayload('Drafts')
          </button>
        </div>
        <Drawer.Root v-slot="{ payload }" :handle="menuDrawer" @open-change="onOpenChange">
          <Drawer.Portal>
            <Drawer.Backdrop class="backdrop" />
            <Drawer.Viewport>
              <Drawer.Popup class="sheet">
                <div class="handle" />
                <Drawer.Title class="title">{{ payload }}</Drawer.Title>
                <Drawer.Description>On Android, the back gesture closes it.</Drawer.Description>
                <Drawer.Close class="btn">Close</Drawer.Close>
              </Drawer.Popup>
            </Drawer.Viewport>
          </Drawer.Portal>
        </Drawer.Root>
      </section>
    </Drawer.Indent>
  </Drawer.Provider>
</template>

<style scoped>
:global(.drawer-portal) {
  isolation: isolate;
}
.indent {
  --indent-transition: calc(1 - clamp(0, calc(var(--drawer-swipe-progress) * 100000), 1));
  transition: transform calc(300ms * var(--indent-transition));
  transform-origin: top center;
}
.indent[data-active] {
  transform: scale(calc(0.98 + 0.02 * var(--drawer-swipe-progress)));
}
.backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / calc(0.4 * (1 - var(--drawer-swipe-progress, 0))));
  transition: opacity 300ms;
}
.backdrop[data-starting-style],
.backdrop[data-ending-style] {
  opacity: 0;
}
.sheet {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  min-height: 240px;
  padding: 16px;
  border-radius: 12px 12px 0 0;
  background: white;
  box-shadow: 0 -4px 24px rgb(0 0 0 / 0.15);
  transform: translateY(
    calc(var(--drawer-snap-point-offset, 0px) + var(--drawer-swipe-movement-y, 0px))
  );
  transition: transform calc(300ms * var(--drawer-swipe-strength, 1));
  touch-action: none;
}
.sheet[data-swiping] {
  transition: none;
}
.sheet[data-nested-drawer-open] {
  transform: translateY(-16px) scale(0.96);
}
.sheet.tall {
  height: 80vh;
}
.sheet.nested {
  min-height: 160px;
}
.sheet[data-starting-style],
.sheet[data-ending-style] {
  transform: translateY(100%);
}
.side {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 280px;
  padding: 16px;
  background: white;
  transform: translateX(var(--drawer-swipe-movement-x, 0px));
  transition: transform 300ms;
  touch-action: none;
}
.side[data-swiping] {
  transition: none;
}
.side[data-starting-style],
.side[data-ending-style] {
  transform: translateX(100%);
}
.handle {
  width: 40px;
  height: 4px;
  margin: 0 auto 12px;
  border-radius: 2px;
  background: #d4d4d4;
}
.title {
  margin: 0 0 8px;
  font-size: 1.1rem;
}
.keyboard-sheet {
  bottom: var(--drawer-keyboard-inset, 0px);
}
.field-label {
  display: grid;
  gap: 4px;
  margin-bottom: 12px;
}
.field-input {
  height: 32px;
  padding: 0 8px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  font: inherit;
}
</style>
