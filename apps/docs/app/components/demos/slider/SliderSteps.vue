<script setup lang="ts">
import { Slider } from 'base-vui-core'

const speeds = ['Off', 'Low', 'Medium', 'High', 'Max']
</script>

<template>
  <Slider.Root :default-value="2" :max="4" thumb-alignment="edge" class="slider">
    <Slider.Label class="slider-label">Fan speed</Slider.Label>
    <Slider.Value v-slot="{ values }" class="slider-value">{{ speeds[values[0]!] }}</Slider.Value>
    <Slider.Control class="slider-control">
      <Slider.Track class="slider-track">
        <Slider.Indicator class="slider-indicator" />
        <Slider.Thumb :get-aria-value-text="(_, value) => speeds[value]!" class="slider-thumb" />
      </Slider.Track>
    </Slider.Control>
    <ol class="slider-marks" aria-hidden="true">
      <li v-for="speed in speeds" :key="speed" class="slider-mark">{{ speed }}</li>
    </ol>
  </Slider.Root>
</template>
