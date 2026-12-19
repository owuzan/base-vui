<script setup lang="ts">
import { Menu, Slider, Switch } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'
import { ref } from 'vue'

const sorts = { newest: 'Newest', oldest: 'Oldest', popular: 'Popular' }

const notify = ref(true)
const sortOpen = ref(false)
const sort = ref<keyof typeof sorts>('newest')
const volume = ref(64)
</script>

<template>
  <ul class="home-specimen">
    <li class="home-specimen-item" data-place="start">
      <div class="home-specimen-object">
        <span id="home-notify-label">Email alerts</span>
        <Switch.Root v-model:checked="notify" class="switch" aria-labelledby="home-notify-label">
          <Switch.Thumb class="switch-thumb" />
        </Switch.Root>
      </div>
      <code class="home-specimen-attr" data-on data-testid="switch-attr"
        ><span>Switch.Root</span>[{{ notify ? 'data-checked' : 'data-unchecked' }}]</code
      >
    </li>

    <li class="home-specimen-item" data-place="end">
      <div class="home-specimen-object">
        <span id="home-sort-label">Sort by</span>
        <Menu.Root v-model:open="sortOpen">
          <Menu.Trigger
            class="button menu-trigger"
            data-size="sm"
            aria-labelledby="home-sort-label home-sort-value"
          >
            <span id="home-sort-value">{{ sorts[sort] }}</span>
            <PhCaretDown :size="14" class="menu-trigger-icon" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner class="positioner" :side-offset="6" align="end">
              <Menu.Popup class="popup menu-popup">
                <Menu.RadioGroup v-model="sort">
                  <Menu.RadioItem
                    v-for="(label, value) in sorts"
                    :key="value"
                    :value
                    close-on-click
                    class="popup-item menu-item menu-check-item"
                  >
                    <Menu.RadioItemIndicator class="menu-check-indicator" keep-mounted>
                      <span class="menu-radio-dot" />
                    </Menu.RadioItemIndicator>
                    <span class="menu-check-label">{{ label }}</span>
                  </Menu.RadioItem>
                </Menu.RadioGroup>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
      <code class="home-specimen-attr" :data-on="sortOpen ? '' : undefined"
        ><span>Menu.Trigger</span>[data-popup-open]</code
      >
    </li>

    <li class="home-specimen-item" data-place="center">
      <Slider.Root v-model="volume" class="slider home-specimen-object home-specimen-slider">
        <Slider.Label class="slider-label">Volume</Slider.Label>
        <Slider.Value class="slider-value" />
        <Slider.Control class="slider-control">
          <Slider.Track class="slider-track">
            <Slider.Indicator class="slider-indicator" />
            <Slider.Thumb class="slider-thumb" />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      <code class="home-specimen-attr"><span>Slider.Thumb</span>[data-dragging]</code>
    </li>
  </ul>
</template>
