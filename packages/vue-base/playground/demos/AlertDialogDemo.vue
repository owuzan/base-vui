<script setup lang="ts">
import { ref } from 'vue'
import { AlertDialog } from 'base-vui-core'

const deleted = ref(false)
const fileHandle = AlertDialog.createHandle<string>()
</script>

<template>
  <section class="demo-section">
    <h3>Basic</h3>
    <AlertDialog.Root>
      <AlertDialog.Trigger class="btn danger" :disabled="deleted"
        >Discard draft</AlertDialog.Trigger
      >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop class="backdrop" />
        <AlertDialog.Popup class="popup">
          <AlertDialog.Title class="title">Discard draft?</AlertDialog.Title>
          <AlertDialog.Description>You can't undo this action.</AlertDialog.Description>
          <div class="actions">
            <AlertDialog.Close class="btn">Cancel</AlertDialog.Close>
            <AlertDialog.Close class="btn danger" @click="deleted = true"
              >Discard</AlertDialog.Close
            >
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
    <p class="hint">
      {{ deleted ? 'Draft discarded.' : 'Clicking the backdrop does not close an alert dialog.' }}
      <button v-if="deleted" class="btn" type="button" @click="deleted = false">Reset</button>
    </p>
  </section>

  <section class="demo-section">
    <h3>Detached triggers, handle and payload</h3>
    <div class="demo-row">
      <AlertDialog.Trigger class="btn" :handle="fileHandle" payload="report.pdf"
        >Delete report.pdf</AlertDialog.Trigger
      >
      <button class="btn" type="button" @click="fileHandle.openWithPayload('notes.txt')">
        handle.openWithPayload('notes.txt')
      </button>
    </div>
    <AlertDialog.Root v-slot="{ payload }" :handle="fileHandle">
      <AlertDialog.Portal>
        <AlertDialog.Backdrop class="backdrop" />
        <AlertDialog.Popup class="popup">
          <AlertDialog.Title class="title">Delete {{ payload }}?</AlertDialog.Title>
          <div class="actions">
            <AlertDialog.Close class="btn">Cancel</AlertDialog.Close>
            <AlertDialog.Close class="btn danger">Delete</AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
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
.btn.danger {
  color: #b91c1c;
}
.btn[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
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
.popup {
  position: fixed;
  top: 50%;
  left: 50%;
  width: 360px;
  padding: 20px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.2);
  transform: translate(-50%, -50%);
  transition:
    opacity 150ms,
    transform 150ms;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.95);
}
.title {
  margin: 0 0 8px;
  font-size: 18px;
}
.actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
