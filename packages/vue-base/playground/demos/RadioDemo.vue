<script setup lang="ts">
import { ref } from 'vue'
import { Radio, RadioGroup } from 'base-vui-core'

const size = ref<unknown>('m')
</script>

<template>
  <section class="demo-section">
    <h3>Radio parts with an indicator</h3>
    <RadioGroup v-model="size" aria-label="Size" class="group">
      <label v-for="option in ['s', 'm', 'l']" :key="option" class="item">
        <Radio.Root :value="option" class="radio"><Radio.Indicator class="dot" /></Radio.Root>
        {{ option.toUpperCase() }}
      </label>
      <label class="item">
        <Radio.Root value="xl" disabled class="radio"><Radio.Indicator class="dot" /></Radio.Root>
        XL (disabled)
      </label>
    </RadioGroup>
    <p>{{ size }}</p>
  </section>
</template>

<style scoped>
.group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.radio {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1px solid #a3a3a3;
  border-radius: 50%;
  background: #fff;
  cursor: pointer;
}
.radio[data-checked] {
  border-color: #4f46e5;
}
.radio[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
.radio:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4f46e5;
  transition: transform 150ms;
}
.dot[data-starting-style],
.dot[data-ending-style] {
  transform: scale(0);
}
</style>
