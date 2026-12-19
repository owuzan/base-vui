<script setup lang="ts">
import { Slider } from 'base-vui-core'
import { reactive } from 'vue'

const bands = reactive({ Bass: 4, Mid: 0, Treble: -2 })
const signed = { signDisplay: 'exceptZero' } as const
</script>

<template>
  <div class="slider-equalizer">
    <Slider.Root
      v-for="(_, band) in bands"
      :key="band"
      v-model="bands[band]"
      :min="-12"
      :max="12"
      :format="signed"
      locale="en-US"
      orientation="vertical"
      class="slider"
    >
      <Slider.Value v-slot="{ formattedValues }" class="slider-value">
        {{ formattedValues[0] }} dB
      </Slider.Value>
      <Slider.Control class="slider-control">
        <Slider.Track class="slider-track">
          <Slider.Indicator class="slider-indicator" />
          <Slider.Thumb :get-aria-value-text="(text) => `${text} dB`" class="slider-thumb" />
        </Slider.Track>
      </Slider.Control>
      <Slider.Label class="slider-equalizer-label">{{ band }}</Slider.Label>
    </Slider.Root>
  </div>
</template>
