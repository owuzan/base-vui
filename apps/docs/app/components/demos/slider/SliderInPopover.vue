<script setup lang="ts">
import { Popover, Slider } from 'base-vui-core'
import { PhSun } from '@phosphor-icons/vue'
import { ref } from 'vue'

const brightness = ref(80)
const contrast = ref(50)
</script>

<template>
  <Popover.Root>
    <Popover.Trigger class="button">
      <PhSun :size="16" />
      Display
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner :side-offset="8" class="positioner">
        <Popover.Popup class="popup slider-popup">
          <Popover.Title class="slider-popup-title">Display</Popover.Title>
          <Slider.Root v-model="brightness" class="slider">
            <Slider.Label class="slider-label">Brightness</Slider.Label>
            <Slider.Value class="slider-value" />
            <Slider.Control class="slider-control">
              <Slider.Track class="slider-track">
                <Slider.Indicator class="slider-indicator" />
                <Slider.Thumb class="slider-thumb" />
              </Slider.Track>
            </Slider.Control>
          </Slider.Root>
          <Slider.Root v-model="contrast" class="slider">
            <Slider.Label class="slider-label">Contrast</Slider.Label>
            <Slider.Value class="slider-value" />
            <Slider.Control class="slider-control">
              <Slider.Track class="slider-track">
                <Slider.Indicator class="slider-indicator" />
                <Slider.Thumb class="slider-thumb" />
              </Slider.Track>
            </Slider.Control>
          </Slider.Root>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
  <p class="demo-readout">
    Brightness <output data-testid="brightness">{{ brightness }}</output>, contrast
    <output data-testid="contrast">{{ contrast }}</output>
  </p>
</template>
