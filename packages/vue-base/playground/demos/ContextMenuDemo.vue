<script setup lang="ts">
import { ref } from 'vue'
import { ContextMenu } from 'base-vui-core'

const log = ref('')
const wrap = ref(false)
const highlighted = ref('')
</script>

<template>
  <section class="demo-section">
    <h3>Right click (or long press) the area</h3>
    <ContextMenu.Root
      @item-highlighted="
        (el, details) => (highlighted = el ? `${details.label} (${details.reason})` : '')
      "
    >
      <ContextMenu.Trigger class="area">Right click here</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Positioner class="positioner">
          <ContextMenu.Popup class="popup">
            <ContextMenu.Item class="item" @click="log = 'Back'">Back</ContextMenu.Item>
            <ContextMenu.Item class="item" @click="log = 'Reload'">Reload</ContextMenu.Item>
            <ContextMenu.Item class="item" disabled>Forward</ContextMenu.Item>
            <ContextMenu.Separator class="separator" />
            <ContextMenu.CheckboxItem v-model:checked="wrap" class="item">
              <ContextMenu.CheckboxItemIndicator class="indicator" keep-mounted
                >✓</ContextMenu.CheckboxItemIndicator
              >
              Word wrap
            </ContextMenu.CheckboxItem>
            <ContextMenu.SubmenuRoot>
              <ContextMenu.SubmenuTrigger class="item">More tools ›</ContextMenu.SubmenuTrigger>
              <ContextMenu.Portal>
                <ContextMenu.Positioner class="positioner">
                  <ContextMenu.Popup class="popup">
                    <ContextMenu.Item class="item" @click="log = 'Inspect'"
                      >Inspect</ContextMenu.Item
                    >
                    <ContextMenu.Item class="item" @click="log = 'Save page'"
                      >Save page</ContextMenu.Item
                    >
                  </ContextMenu.Popup>
                </ContextMenu.Positioner>
              </ContextMenu.Portal>
            </ContextMenu.SubmenuRoot>
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
    <p>last action: {{ log || '—' }} · wrap: {{ wrap }} · highlighted: {{ highlighted || '—' }}</p>
  </section>
</template>

<style scoped>
.area {
  display: grid;
  place-items: center;
  width: 360px;
  height: 200px;
  border: 2px dashed #d4d4d4;
  border-radius: 8px;
  color: #737373;
  user-select: none;
}
.area[data-popup-open] {
  border-color: #6366f1;
}
.positioner {
  z-index: 10;
}
.popup {
  min-width: 180px;
  padding: 4px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
  outline: none;
}
.item {
  display: flex;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 4px;
  cursor: default;
  outline: none;
}
.item[data-highlighted] {
  background: #eef2ff;
}
.item[data-disabled] {
  opacity: 0.45;
}
.indicator {
  width: 12px;
}
.indicator[data-unchecked] {
  visibility: hidden;
}
.indicator[hidden] {
  display: inline-block;
}
.separator {
  height: 1px;
  margin: 4px 0;
  background: #e5e5e5;
}
</style>
