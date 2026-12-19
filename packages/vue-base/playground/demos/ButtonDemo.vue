<script setup lang="ts">
import { ref } from 'vue'
import { Button } from 'base-vui-core'

const count = ref(0)
</script>

<template>
  <section class="demo-section">
    <h3>Basic</h3>
    <div class="demo-row">
      <Button class="btn" @click="count++">Clicked {{ count }} times</Button>
      <Button class="btn" disabled>Disabled</Button>
      <Button class="btn" disabled focusable-when-disabled>Focusable when disabled</Button>
    </div>
  </section>
  <section class="demo-section">
    <h3>Non-native</h3>
    <div class="demo-row">
      <Button class="btn" as="span" :native-button="false" @click="count++">Span button</Button>
      <Button as-child :native-button="false">
        <a class="btn" href="#button" @click="count++">Link via asChild</a>
      </Button>
    </div>
  </section>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 14px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  color: inherit;
  cursor: pointer;
  user-select: none;
}
.btn:hover {
  background: #f5f5f5;
}
.btn:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.btn[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
