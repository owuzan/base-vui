<script setup lang="ts">
import { ref } from 'vue'
import { Tooltip } from 'base-vui-core'

const disabled = ref(false)
const tools = ['Bold', 'Italic', 'Underline']
const toolbarTip = Tooltip.createHandle<string>()
const actions = ['Cut', 'Copy', 'Paste the clipboard contents']
</script>

<template>
  <section class="demo-section">
    <h3>Provider group (instant after the first)</h3>
    <Tooltip.Provider :delay="500" :timeout="400">
      <div class="demo-row">
        <Tooltip.Root v-for="tool in tools" :key="tool">
          <Tooltip.Trigger class="btn">{{ tool[0] }}</Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner :side-offset="8">
              <Tooltip.Popup class="popup">
                <Tooltip.Arrow class="arrow" />
                {{ tool }}
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    </Tooltip.Provider>
  </section>

  <section class="demo-section">
    <h3>Track cursor and disabled</h3>
    <div class="demo-row">
      <Tooltip.Root track-cursor-axis="x">
        <Tooltip.Trigger class="btn wide" :delay="0">Follows the cursor on x</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner side="bottom" :side-offset="8">
            <Tooltip.Popup class="popup">Tracking</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
      <Tooltip.Root :disabled="disabled">
        <Tooltip.Trigger class="btn" :delay="0">Maybe disabled</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner :side-offset="8">
            <Tooltip.Popup class="popup">Enabled tooltip</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
      <label><input v-model="disabled" type="checkbox" /> disabled</label>
    </div>
  </section>

  <section class="demo-section">
    <h3>Detached triggers with one animated tooltip (Viewport)</h3>
    <div class="demo-row">
      <Tooltip.Trigger
        v-for="action in actions"
        :key="action"
        :handle="toolbarTip"
        :payload="action"
        :delay="200"
        :close-delay="200"
        class="btn"
      >
        {{ action.split(' ')[0] }}
      </Tooltip.Trigger>
    </div>
    <Tooltip.Root v-slot="{ payload }" :handle="toolbarTip">
      <Tooltip.Portal>
        <Tooltip.Positioner class="morph-positioner" :side-offset="8">
          <Tooltip.Popup class="popup">
            <Tooltip.Arrow class="arrow" />
            <Tooltip.Viewport class="viewport">{{ payload }}</Tooltip.Viewport>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  </section>
</template>

<style scoped>
.btn {
  height: 32px;
  min-width: 32px;
  padding: 0 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
.btn[data-popup-open] {
  background: #f5f5f5;
}
.wide {
  width: 280px;
}
.popup {
  position: relative;
  padding: 4px 8px;
  border-radius: 6px;
  background: #1a1a1a;
  color: #fff;
  font-size: 13px;
  transform-origin: var(--transform-origin);
  transition:
    opacity 120ms,
    transform 120ms;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.9);
}
.popup[data-instant] {
  transition-duration: 0ms;
}
.arrow {
  width: 8px;
  height: 8px;
  background: #1a1a1a;
  transform: rotate(45deg);
}
.arrow[data-side='top'] {
  bottom: -4px;
}
.arrow[data-side='bottom'] {
  top: -4px;
}
.morph-positioner {
  transition:
    top 200ms,
    left 200ms;
}
.morph-positioner[data-instant] {
  transition: none;
}
.viewport {
  position: relative;
  overflow: hidden;
}
.viewport :deep([data-current]),
.viewport :deep([data-previous]) {
  white-space: nowrap;
  transition:
    opacity 150ms,
    transform 150ms;
}
.viewport[data-activation-direction~='right'] :deep([data-current][data-starting-style]),
.viewport[data-activation-direction~='left'] :deep([data-previous][data-ending-style]) {
  opacity: 0;
  transform: translateX(30%);
}
.viewport[data-activation-direction~='left'] :deep([data-current][data-starting-style]),
.viewport[data-activation-direction~='right'] :deep([data-previous][data-ending-style]) {
  opacity: 0;
  transform: translateX(-30%);
}
</style>
