<script setup lang="ts">
import { NumberField, Toolbar } from 'base-vui-core'
import { PhCornersOut, PhImage, PhMinus, PhPlus } from '@phosphor-icons/vue'
import { ref } from 'vue'

const zoom = ref<number | null>(100)
</script>

<template>
  <div class="toolbar-stack">
    <Toolbar.Root class="toolbar" aria-label="View">
      <Toolbar.Button class="toolbar-button" @click="zoom = 100">
        <PhCornersOut :size="16" class="toolbar-button-icon" />
        Fit
      </Toolbar.Button>

      <Toolbar.Separator class="toolbar-separator" />

      <NumberField.Root
        v-model="zoom"
        :min="25"
        :max="400"
        :step="25"
        :format="{ style: 'unit', unit: 'percent' }"
        class="toolbar-number-field"
      >
        <NumberField.Group class="toolbar-number-group">
          <NumberField.Decrement class="toolbar-number-button" aria-label="Zoom out">
            <PhMinus :size="14" />
          </NumberField.Decrement>
          <Toolbar.Input as-child>
            <NumberField.Input class="toolbar-number-input" aria-label="Zoom" />
          </Toolbar.Input>
          <NumberField.Increment class="toolbar-number-button" aria-label="Zoom in">
            <PhPlus :size="14" />
          </NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
    </Toolbar.Root>

    <div class="toolbar-preview">
      <PhImage :size="(48 * (zoom ?? 100)) / 100" />
    </div>
    <p class="demo-readout">
      Zoom: <output data-testid="zoom">{{ zoom === null ? '–' : `${zoom}%` }}</output>
    </p>
  </div>
</template>
