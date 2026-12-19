<script setup lang="ts">
import {
  DirectionProvider,
  Slider,
  Tabs,
  Toggle,
  ToggleGroup,
  type TextDirection,
  type ToggleGroupChangeEventDetails,
} from 'base-vui-core'
import { computed, ref } from 'vue'

const selected = ref<TextDirection[]>(['rtl'])
const direction = computed(() => selected.value[0] ?? 'ltr')

function keepOnePressed(value: string[], details: ToggleGroupChangeEventDetails) {
  if (!value.length) details.cancel()
}
</script>

<template>
  <div class="direction-provider-stack">
    <ToggleGroup
      v-model="selected"
      class="toggle-group"
      aria-label="Text direction"
      @value-change="keepOnePressed"
    >
      <Toggle value="ltr" class="toggle-group-item">Left to right</Toggle>
      <Toggle value="rtl" class="toggle-group-item">Right to left</Toggle>
    </ToggleGroup>

    <div :dir="direction" class="direction-provider-frame">
      <DirectionProvider :direction>
        <Tabs.Root default-value="overview">
          <Tabs.List class="tabs-list" data-variant="underline" aria-label="Project">
            <Tabs.Tab value="overview" class="tab">Overview</Tabs.Tab>
            <Tabs.Tab value="deployments" class="tab">Deployments</Tabs.Tab>
            <Tabs.Tab value="settings" class="tab">Settings</Tabs.Tab>
            <Tabs.Indicator class="tabs-indicator" render-before-hydration />
          </Tabs.List>
        </Tabs.Root>
        <Slider.Root :default-value="60" class="slider">
          <Slider.Label class="slider-label">Brightness</Slider.Label>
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

    <p class="demo-readout">
      Direction: <output data-testid="direction">{{ direction }}</output>
    </p>
  </div>
</template>
