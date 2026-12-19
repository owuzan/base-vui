<script setup lang="ts">
import { Slider } from 'base-vui-core'
</script>

<template>
  <Slider.Root :default-value="40" class="slider">
    <Slider.Label class="slider-label">Volume</Slider.Label>
    <Slider.Value class="slider-value" />
    <Slider.Control class="slider-control">
      <Slider.Track class="slider-track">
        <Slider.Indicator class="slider-indicator" />
        <Slider.Thumb class="slider-thumb" />
      </Slider.Track>
    </Slider.Control>
  </Slider.Root>
</template>
