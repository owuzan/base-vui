<script setup lang="ts">
import { ref } from 'vue'
import { Toggle, ToggleGroup } from 'base-vui-core'

const align = ref(['left'])
const formats = ref<string[]>([])
</script>

<template>
  <section class="demo-section">
    <h3>Single (v-model)</h3>
    <div class="demo-row">
      <ToggleGroup v-model="align" class="group" aria-label="Text alignment">
        <Toggle value="left" class="toggle">Left</Toggle>
        <Toggle value="center" class="toggle">Center</Toggle>
        <Toggle value="right" class="toggle">Right</Toggle>
      </ToggleGroup>
      <span>{{ align }}</span>
    </div>
  </section>
  <section class="demo-section">
    <h3>Multiple, vertical, no loop</h3>
    <div class="demo-row">
      <ToggleGroup
        v-model="formats"
        multiple
        orientation="vertical"
        :loop-focus="false"
        class="group"
        aria-label="Formatting"
      >
        <Toggle value="bold" class="toggle">Bold</Toggle>
        <Toggle value="italic" class="toggle">Italic</Toggle>
        <Toggle value="strike" class="toggle" disabled>Strike</Toggle>
        <Toggle value="underline" class="toggle">Underline</Toggle>
      </ToggleGroup>
      <span>{{ formats }}</span>
    </div>
  </section>
  <section class="demo-section">
    <h3>Disabled group</h3>
    <ToggleGroup disabled :default-value="['a']" class="group">
      <Toggle value="a" class="toggle">A</Toggle>
      <Toggle value="b" class="toggle">B</Toggle>
    </ToggleGroup>
  </section>
</template>

<style scoped>
.group {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
}
.group[data-orientation='vertical'] {
  flex-direction: column;
}
.group[data-disabled] {
  opacity: 0.5;
}
.toggle {
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  font: inherit;
  cursor: pointer;
}
.toggle:hover {
  background: #f5f5f5;
}
.toggle[data-pressed] {
  background: #eef2ff;
  color: #3730a3;
}
.toggle:focus-visible {
  outline: 2px solid #6366f1;
}
.toggle[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
