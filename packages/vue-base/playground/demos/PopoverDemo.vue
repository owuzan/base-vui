<script setup lang="ts">
import { ref } from 'vue'
import { Popover } from 'base-vui-core'

const open = ref(false)
const reason = ref('')

const teamPopover = Popover.createHandle<{ name: string; role: string }>()
const people = [
  { name: 'Ada', role: 'Engineering' },
  { name: 'Grace', role: 'Research' },
  { name: 'Linus', role: 'Kernel' },
]
const actions = ref<Popover.PopoverRootActions | null>(null)
</script>

<template>
  <section class="demo-section">
    <h3>Basic</h3>
    <Popover.Root
      v-model:open="open"
      @open-change="(_value: boolean, details: { reason: string }) => (reason = details.reason)"
    >
      <Popover.Trigger class="btn">Notifications</Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner :side-offset="8">
          <Popover.Popup class="popup">
            <Popover.Arrow class="arrow" />
            <Popover.Title class="title">Notifications</Popover.Title>
            <Popover.Description>You are all caught up.</Popover.Description>
            <Popover.Close class="btn">Close</Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
    <p>open: {{ open }} (last reason: {{ reason || '-' }})</p>
  </section>

  <section class="demo-section">
    <h3>Open on hover</h3>
    <Popover.Root>
      <Popover.Trigger class="btn" open-on-hover :delay="200" :close-delay="150">
        Hover me
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="right" :side-offset="8">
          <Popover.Popup class="popup">
            <Popover.Arrow class="arrow" />
            Moving into the popup keeps it open. Click the trigger to pin it.
            <a href="#popover">A link</a>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  </section>

  <section class="demo-section">
    <h3>Modal with backdrop and nested popover</h3>
    <Popover.Root modal>
      <Popover.Trigger class="btn">Edit profile</Popover.Trigger>
      <Popover.Portal>
        <Popover.Backdrop class="backdrop" />
        <Popover.Positioner :side-offset="8">
          <Popover.Popup class="popup">
            <Popover.Title class="title">Profile</Popover.Title>
            <label>Name <input value="Ada" /></label>
            <div class="row">
              <Popover.Root>
                <Popover.Trigger class="btn">More options</Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="right" :side-offset="8">
                    <Popover.Popup class="popup">
                      Nested popover. Escape closes only this one.
                      <Popover.Close class="btn">Done</Popover.Close>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
              <Popover.Close class="btn">Save</Popover.Close>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  </section>

  <section class="demo-section">
    <h3>Detached triggers, payload and animated Viewport</h3>
    <div class="row">
      <Popover.Trigger
        v-for="person in people"
        :key="person.name"
        :handle="teamPopover"
        :payload="person"
        class="btn"
      >
        {{ person.name }}
      </Popover.Trigger>
      <button class="btn" @click="actions?.close()">Close via actionsRef</button>
    </div>
    <Popover.Root
      v-slot="{ payload }"
      :handle="teamPopover"
      :actions-ref="(value: Popover.PopoverRootActions | null) => (actions = value)"
    >
      <Popover.Portal>
        <Popover.Positioner class="morph-positioner" :side-offset="8">
          <Popover.Popup class="popup morph-popup">
            <Popover.Arrow class="arrow" />
            <Popover.Viewport class="viewport">
              <Popover.Title class="title">{{ (payload as { name: string })?.name }}</Popover.Title>
              <Popover.Description>
                Team: {{ (payload as { role: string })?.role }}
              </Popover.Description>
            </Popover.Viewport>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  </section>
</template>

<style scoped>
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
.popup {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 260px;
  padding: 12px 16px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms,
    transform 150ms;
}
.popup:focus-visible {
  outline: none;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.95);
}
.title {
  margin: 0;
  font-size: 15px;
}
.row {
  display: flex;
  gap: 8px;
}
.arrow {
  width: 10px;
  height: 10px;
  background: #fff;
  border: 1px solid #e5e5e5;
  transform: rotate(45deg);
}
.arrow[data-side='bottom'] {
  top: -6px;
  border-right: 0;
  border-bottom: 0;
}
.arrow[data-side='top'] {
  bottom: -6px;
  border-left: 0;
  border-top: 0;
}
.arrow[data-side='right'] {
  left: -6px;
  border-top: 0;
  border-right: 0;
}
.arrow[data-side='left'] {
  right: -6px;
  border-bottom: 0;
  border-left: 0;
}
.backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 20%);
  transition: opacity 150ms;
}
.backdrop[data-starting-style],
.backdrop[data-ending-style] {
  opacity: 0;
}
.morph-positioner {
  width: var(--positioner-width);
  height: var(--positioner-height);
  transition:
    top 200ms,
    left 200ms;
}
.morph-positioner[data-instant] {
  transition: none;
}
.morph-popup {
  width: var(--popup-width, auto);
  height: var(--popup-height, auto);
  overflow: hidden;
  transition:
    opacity 150ms,
    transform 150ms,
    width 200ms,
    height 200ms;
}
.viewport {
  position: relative;
}
.viewport :deep([data-current]),
.viewport :deep([data-previous]) {
  transition:
    opacity 200ms,
    transform 200ms;
}
.viewport :deep([data-previous]) {
  width: calc(var(--popup-width) - 32px);
}
.viewport[data-activation-direction~='right'] :deep([data-current][data-starting-style]) {
  opacity: 0;
  transform: translateX(40%);
}
.viewport[data-activation-direction~='left'] :deep([data-current][data-starting-style]) {
  opacity: 0;
  transform: translateX(-40%);
}
.viewport[data-activation-direction~='right'] :deep([data-previous][data-ending-style]) {
  opacity: 0;
  transform: translateX(-40%);
}
.viewport[data-activation-direction~='left'] :deep([data-previous][data-ending-style]) {
  opacity: 0;
  transform: translateX(40%);
}
</style>
