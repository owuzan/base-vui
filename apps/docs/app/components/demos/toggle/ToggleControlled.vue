<script setup lang="ts">
import { Toggle } from 'base-vui-core'
import {
  PhMicrophone,
  PhMicrophoneSlash,
  PhVideoCamera,
  PhVideoCameraSlash,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const muted = ref(false)
const cameraOff = ref(true)
</script>

<template>
  <div class="toggle-call">
    <div class="toggle-call-tile" :data-camera-off="cameraOff ? '' : undefined">
      <span v-if="cameraOff" class="toggle-call-avatar" aria-hidden="true">MK</span>
      <span class="toggle-call-name">
        <PhMicrophoneSlash v-if="muted" :size="14" weight="bold" aria-label="Muted" />
        Maya Kim
      </span>
    </div>
    <div class="toggle-call-controls">
      <Toggle
        v-model:pressed="muted"
        class="toggle toggle-call-control"
        data-shape="square"
        aria-label="Mute microphone"
      >
        <PhMicrophoneSlash v-if="muted" :size="20" />
        <PhMicrophone v-else :size="20" />
      </Toggle>
      <Toggle
        v-model:pressed="cameraOff"
        class="toggle toggle-call-control"
        data-shape="square"
        aria-label="Turn off camera"
      >
        <PhVideoCameraSlash v-if="cameraOff" :size="20" />
        <PhVideoCamera v-else :size="20" />
      </Toggle>
    </div>
    <p class="demo-readout">
      Microphone <output data-testid="microphone">{{ muted ? 'muted' : 'live' }}</output> · Camera
      <output data-testid="camera">{{ cameraOff ? 'off' : 'on' }}</output>
    </p>
  </div>
</template>
