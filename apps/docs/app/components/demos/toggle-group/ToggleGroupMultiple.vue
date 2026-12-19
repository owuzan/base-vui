<script setup lang="ts">
import { Toggle, ToggleGroup } from 'base-vui-core'
import { PhTextB, PhTextItalic, PhTextUnderline } from '@phosphor-icons/vue'
import { ref } from 'vue'

const marks = ref(['bold', 'italic'])
</script>

<template>
  <div class="toggle-group-stack">
    <ToggleGroup v-model="marks" multiple class="toggle-group" aria-label="Text formatting">
      <Toggle value="bold" class="toggle-group-item" data-shape="square" aria-label="Bold">
        <PhTextB :size="18" weight="bold" />
      </Toggle>
      <Toggle value="italic" class="toggle-group-item" data-shape="square" aria-label="Italic">
        <PhTextItalic :size="18" />
      </Toggle>
      <Toggle
        value="underline"
        class="toggle-group-item"
        data-shape="square"
        aria-label="Underline"
      >
        <PhTextUnderline :size="18" />
      </Toggle>
    </ToggleGroup>
    <p
      class="toggle-group-preview"
      :data-bold="marks.includes('bold') || undefined"
      :data-italic="marks.includes('italic') || undefined"
      :data-underline="marks.includes('underline') || undefined"
    >
      Release notes go out to every workspace on Thursday morning.
    </p>
    <p class="demo-readout">
      Pressed: <output data-testid="marks">{{ marks.join(', ') || 'none' }}</output>
    </p>
  </div>
</template>
