<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Progress } from 'base-vui-core'

const value = ref(20)
const playing = ref(true)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    if (playing.value) value.value = value.value >= 100 ? 0 : value.value + 10
  }, 800)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section class="demo-section">
    <h3>Determinate</h3>
    <div class="demo-row">
      <label><input v-model="playing" type="checkbox" /> Auto advance</label>
      <input v-model.number="value" type="range" min="0" max="100" aria-label="Value" />
    </div>
    <Progress.Root :value="value" class="progress">
      <div class="header">
        <Progress.Label>Exporting</Progress.Label>
        <Progress.Value />
      </div>
      <Progress.Track class="track"><Progress.Indicator class="indicator" /></Progress.Track>
    </Progress.Root>
  </section>
  <section class="demo-section">
    <h3>Custom range (50–150), values outside it are clamped</h3>
    <Progress.Root :value="value + 40" :min="50" :max="150" class="progress">
      <div class="header">
        <Progress.Label>Uploading</Progress.Label>
        <Progress.Value v-slot="{ formattedValue }">{{ formattedValue }}</Progress.Value>
      </div>
      <Progress.Track class="track"><Progress.Indicator class="indicator" /></Progress.Track>
    </Progress.Root>
  </section>
  <section class="demo-section">
    <h3>Indeterminate</h3>
    <Progress.Root :value="null" class="progress">
      <Progress.Label>Loading</Progress.Label>
      <Progress.Track class="track"><Progress.Indicator class="indicator" /></Progress.Track>
    </Progress.Root>
  </section>
</template>

<style scoped>
.progress {
  width: 240px;
  display: grid;
  gap: 6px;
}
.header {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}
.track {
  position: relative;
  height: 6px;
  overflow: hidden;
  border-radius: 3px;
  background: #e5e7eb;
}
.indicator {
  position: absolute;
  background: #6366f1;
  transition: width 300ms;
}
.indicator[data-complete] {
  background: #16a34a;
}
.indicator[data-indeterminate] {
  width: 40%;
  height: 100%;
  animation: slide 1.2s ease-in-out infinite;
}
@keyframes slide {
  from {
    left: -40%;
  }
  to {
    left: 100%;
  }
}
</style>
