<script setup lang="ts">
import { Popover, Select, Slider, Switch } from 'base-vui'
import { PhCaretUpDown, PhCheck, PhMoon } from '@phosphor-icons/vue'
import { ref } from 'vue'

const tones = { chime: 'Chime', glass: 'Glass', pulse: 'Pulse', ripple: 'Ripple' }

const sound = ref(true)
const tone = ref<keyof typeof tones>('chime')
const volume = ref(60)
</script>

<template>
  <div class="home-card">
    <div class="home-card-header">
      <p class="home-card-title">Alerts</p>
      <Popover.Root>
        <Popover.Trigger
          class="button"
          data-variant="ghost"
          data-shape="square"
          data-size="sm"
          aria-label="Quiet hours"
        >
          <PhMoon :size="16" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner class="positioner" :side-offset="8" align="end">
            <Popover.Popup class="popup home-popover">
              <Popover.Title class="popover-title">Quiet hours</Popover.Title>
              <Popover.Description class="popover-description">
                Alerts stay silent from 22:00 to 08:00.
              </Popover.Description>
              <Popover.Close class="button" data-size="sm">Got it</Popover.Close>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>

    <div class="home-card-row">
      <span id="home-sound-label">Play a sound</span>
      <Switch.Root v-model:checked="sound" class="switch" aria-labelledby="home-sound-label">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </div>

    <div class="home-card-row" :data-disabled="sound ? undefined : ''">
      <span id="home-tone-label">Tone</span>
      <Select.Root v-model="tone" :items="tones" :disabled="!sound">
        <Select.Trigger class="select-trigger home-select" aria-labelledby="home-tone-label">
          <Select.Value class="select-value" />
          <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner class="positioner">
            <Select.Popup class="popup select-popup">
              <Select.List class="select-list">
                <Select.Item v-for="(label, value) in tones" :key="value" :value class="popup-item">
                  <Select.ItemText>{{ label }}</Select.ItemText>
                  <Select.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Select.ItemIndicator>
                </Select.Item>
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>

    <Slider.Root v-model="volume" :disabled="!sound" class="slider home-slider">
      <Slider.Label class="slider-label">Volume</Slider.Label>
      <Slider.Value class="slider-value" />
      <Slider.Control class="slider-control">
        <Slider.Track class="slider-track">
          <Slider.Indicator class="slider-indicator" />
          <Slider.Thumb class="slider-thumb" />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  </div>

  <p class="home-state">
    <span class="home-state-tag">&lt;Switch.Root</span>
    <span class="home-state-attr">{{ sound ? 'data-checked' : 'data-unchecked' }}</span>
    <span class="home-state-tag">/&gt;</span>
  </p>
</template>
