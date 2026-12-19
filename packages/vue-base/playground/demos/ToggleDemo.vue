<script setup lang="ts">
import { ref } from 'vue'
import { Toggle } from 'base-vui-core'

const starred = ref(false)
</script>

<template>
  <section class="demo-section">
    <h3>Uncontrolled</h3>
    <div class="demo-row">
      <Toggle class="toggle" aria-label="Bold">B</Toggle>
      <Toggle class="toggle" default-pressed aria-label="Italic"><i>I</i></Toggle>
      <Toggle class="toggle" disabled aria-label="Underline"><u>U</u></Toggle>
    </div>
  </section>
  <section class="demo-section">
    <h3>Controlled (v-model:pressed)</h3>
    <div class="demo-row">
      <Toggle v-slot="{ pressed }" v-model:pressed="starred" class="toggle" aria-label="Star">
        {{ pressed ? '★' : '☆' }}
      </Toggle>
      <span>pressed: {{ starred }}</span>
    </div>
  </section>
</template>

<style scoped>
.toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
.toggle[data-pressed] {
  background: #eef2ff;
  border-color: #6366f1;
  color: #3730a3;
}
.toggle:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.toggle[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
