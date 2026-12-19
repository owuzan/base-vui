<script setup lang="ts">
import { Slider } from 'base-vui-core'
import { ref } from 'vue'

const price = ref([120, 360])
const committed = ref([120, 360])
const usd = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const
</script>

<template>
  <Slider.Root
    v-model="price"
    :max="500"
    :step="10"
    :min-steps-between-values="5"
    :format="usd"
    locale="en-US"
    class="slider"
    @value-committed="(value) => (committed = value as number[])"
  >
    <Slider.Label class="slider-label">Price</Slider.Label>
    <Slider.Value class="slider-value" />
    <Slider.Control class="slider-control">
      <Slider.Track class="slider-track">
        <Slider.Indicator class="slider-indicator" />
        <Slider.Thumb :index="0" aria-label="Minimum price" class="slider-thumb" />
        <Slider.Thumb :index="1" aria-label="Maximum price" class="slider-thumb" />
      </Slider.Track>
    </Slider.Control>
  </Slider.Root>
  <p class="demo-readout">
    Searching
    <output data-testid="price-committed">${{ committed[0] }} – ${{ committed[1] }}</output>
  </p>
</template>
