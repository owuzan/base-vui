<script setup lang="ts">
import { DirectionProvider, Slider } from 'base-vui-core'
</script>

<template>
  <div dir="rtl" class="direction-provider-frame">
    <DirectionProvider direction="rtl">
      <Slider.Root :default-value="25" locale="ar-EG" class="slider">
        <Slider.Label class="slider-label">مستوى الصوت</Slider.Label>
        <Slider.Value class="slider-value" />
        <Slider.Control class="slider-control">
          <Slider.Track class="slider-track">
            <Slider.Indicator class="slider-indicator" />
            <Slider.Thumb class="slider-thumb" />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
    </DirectionProvider>
  </div>
</template>
