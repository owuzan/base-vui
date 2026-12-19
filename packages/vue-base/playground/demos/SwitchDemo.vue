<script setup lang="ts">
import { ref } from 'vue'
import { Field, Switch } from 'base-vui-core'

const wifi = ref(true)
</script>

<template>
  <section class="demo-section">
    <h3>Switch</h3>
    <div class="demo-row">
      <label class="item"
        ><Switch.Root v-model:checked="wifi" class="switch"
          ><Switch.Thumb class="thumb" /></Switch.Root
        >Wi-Fi: {{ wifi }}</label
      >
      <label class="item"
        ><Switch.Root disabled class="switch"><Switch.Thumb class="thumb" /></Switch.Root
        >Disabled</label
      >
      <label class="item"
        ><Switch.Root read-only default-checked class="switch"
          ><Switch.Thumb class="thumb" /></Switch.Root
        >Read only</label
      >
    </div>
  </section>
  <section class="demo-section">
    <h3>Inside Field</h3>
    <Field.Root name="notifications" class="item">
      <Switch.Root class="switch" value="yes" unchecked-value="no"
        ><Switch.Thumb class="thumb"
      /></Switch.Root>
      <Field.Label>Notifications</Field.Label>
    </Field.Root>
  </section>
  <section class="demo-section">
    <h3>nativeButton (Enter and Space toggle)</h3>
    <Field.Root class="item">
      <Switch.Root native-button as="button" class="switch"
        ><Switch.Thumb class="thumb"
      /></Switch.Root>
      <Field.Label>Bluetooth</Field.Label>
    </Field.Root>
  </section>
</template>

<style scoped>
.item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.switch {
  position: relative;
  display: inline-flex;
  width: 36px;
  height: 20px;
  padding: 2px;
  border-radius: 999px;
  background: #d4d4d4;
  cursor: pointer;
  transition: background 150ms;
}
.switch[data-checked] {
  background: #4f46e5;
}
.switch[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
.switch:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 150ms;
}
.thumb[data-checked] {
  transform: translateX(16px);
}
</style>
