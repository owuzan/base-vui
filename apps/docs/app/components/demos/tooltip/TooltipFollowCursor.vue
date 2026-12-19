<script setup lang="ts">
import { Tooltip } from 'base-vui-core'
import { ref } from 'vue'

const duration = 754
const position = ref(212)
const hovered = ref<number | null>(null)

const format = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

function timeAt(event: PointerEvent | MouseEvent) {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1)
  return Math.round(ratio * duration)
}

function seek(event: MouseEvent) {
  if (event.detail > 0) position.value = timeAt(event)
}
</script>

<template>
  <div class="tooltip-player">
    <Tooltip.Root track-cursor-axis="x">
      <Tooltip.Trigger
        class="tooltip-timeline"
        :delay="0"
        :close-on-click="false"
        :aria-label="`Seek, ${format(position)} of ${format(duration)}`"
        @pointermove="hovered = timeAt($event)"
        @pointerleave="hovered = null"
        @click="seek"
      >
        <progress
          class="tooltip-timeline-bar"
          :value="position"
          :max="duration"
          aria-hidden="true"
        />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner class="positioner" :side-offset="10">
          <Tooltip.Popup class="tooltip-popup">
            {{ format(hovered ?? position) }}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
    <div class="tooltip-player-meta">
      <output data-testid="playhead">{{ format(position) }}</output>
      <span>{{ format(duration) }}</span>
    </div>
  </div>
</template>
