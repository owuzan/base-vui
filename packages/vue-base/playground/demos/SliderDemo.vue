<script setup lang="ts">
import { ref } from 'vue'
import { Slider } from 'base-vui-core'

const volume = ref(40)
const committed = ref(40)
const range = ref([20, 60])
const usd = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const
const lastTarget = ref('')

function onFormValueChange(_value: unknown, details: { event?: Event }) {
  lastTarget.value = JSON.stringify(details.event?.target)
}
</script>

<template>
  <section class="demo-section">
    <h3>Single</h3>
    <Slider.Root v-model="volume" class="slider" @value-committed="committed = $event as number">
      <div class="header">
        <Slider.Label>Volume</Slider.Label>
        <Slider.Value />
      </div>
      <Slider.Control class="control">
        <Slider.Track class="track">
          <Slider.Indicator class="indicator" />
          <Slider.Thumb class="thumb" />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
    <p>Committed: {{ committed }}</p>
  </section>

  <section class="demo-section">
    <h3>Form libraries: event.target holds value and name</h3>
    <Slider.Root
      name="brightness"
      :default-value="70"
      class="slider"
      @value-change="onFormValueChange"
    >
      <Slider.Control class="control">
        <Slider.Track class="track">
          <Slider.Indicator class="indicator" />
          <Slider.Thumb class="thumb" aria-label="Brightness" />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
    <p class="hint">event.target: {{ lastTarget || 'drag the thumb' }}</p>
  </section>

  <section class="demo-section">
    <h3>Range with min distance and currency format</h3>
    <Slider.Root
      v-model="range"
      :max="500"
      :step="5"
      :min-steps-between-values="4"
      :format="usd"
      class="slider"
    >
      <div class="header">
        <Slider.Label>Price</Slider.Label>
        <Slider.Value />
      </div>
      <Slider.Control class="control">
        <Slider.Track class="track">
          <Slider.Indicator class="indicator" />
          <Slider.Thumb class="thumb" :get-aria-label="(i) => (i === 0 ? 'Minimum' : 'Maximum')" />
          <Slider.Thumb class="thumb" :get-aria-label="(i) => (i === 0 ? 'Minimum' : 'Maximum')" />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  </section>

  <section class="demo-section">
    <h3>Swap collisions, edge alignment, vertical, disabled</h3>
    <div class="row">
      <Slider.Root
        :default-value="[30, 70]"
        thumb-collision-behavior="swap"
        thumb-alignment="edge"
        class="slider"
      >
        <Slider.Control class="control">
          <Slider.Track class="track">
            <Slider.Indicator class="indicator" />
            <Slider.Thumb class="thumb" aria-label="Start" />
            <Slider.Thumb class="thumb" aria-label="End" />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      <Slider.Root :default-value="50" orientation="vertical" class="slider">
        <Slider.Control class="control">
          <Slider.Track class="track">
            <Slider.Indicator class="indicator" />
            <Slider.Thumb class="thumb" aria-label="Vertical" />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      <Slider.Root :default-value="30" disabled class="slider">
        <Slider.Control class="control">
          <Slider.Track class="track">
            <Slider.Indicator class="indicator" />
            <Slider.Thumb class="thumb" aria-label="Disabled" />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
    </div>
  </section>
</template>

<style scoped>
.row {
  display: flex;
  gap: 32px;
  align-items: center;
}
.slider {
  display: grid;
  gap: 6px;
  width: 240px;
}
.slider[data-orientation='vertical'] {
  width: auto;
}
.header {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}
.control {
  display: flex;
  align-items: center;
  padding: 8px 0;
  cursor: pointer;
}
.control[data-orientation='vertical'] {
  height: 160px;
  padding: 0 8px;
}
.track {
  width: 100%;
  height: 4px;
  border-radius: 2px;
  background: #e5e7eb;
}
.track[data-orientation='vertical'] {
  width: 4px;
  height: 100%;
}
.indicator {
  border-radius: 2px;
  background: #6366f1;
}
.thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: white;
  border: 2px solid #6366f1;
}
.thumb:focus-within {
  outline: 2px solid #a5b4fc;
}
.thumb[data-dragging] {
  background: #e0e7ff;
}
.slider[data-disabled] {
  opacity: 0.5;
}
.slider[data-disabled] .control {
  cursor: not-allowed;
}
</style>
