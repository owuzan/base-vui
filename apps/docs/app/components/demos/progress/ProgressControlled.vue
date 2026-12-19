<script setup lang="ts">
import { Progress } from 'base-vui-core'
import { PhCheck, PhFileZip } from '@phosphor-icons/vue'
import { computed, onBeforeUnmount, ref } from 'vue'

type Phase = 'idle' | 'preparing' | 'uploading' | 'done'

const steps = [6, 11, 4, 9, 13, 7, 3, 10]
const phase = ref<Phase>('idle')
const progress = ref<number | null>(0)
let timer: ReturnType<typeof setTimeout> | undefined

const phaseText: Record<Phase, string> = {
  idle: 'Ready to upload',
  preparing: 'Compressing files',
  uploading: 'Uploading',
  done: 'Uploaded',
}

const buttonText = computed(() =>
  phase.value === 'idle' ? 'Start upload' : phase.value === 'done' ? 'Upload again' : 'Cancel',
)

function stop() {
  clearTimeout(timer)
  clearInterval(timer)
}

function start() {
  phase.value = 'preparing'
  progress.value = null
  timer = setTimeout(() => {
    phase.value = 'uploading'
    progress.value = 0
    let tick = 0
    timer = setInterval(() => {
      progress.value = Math.min(100, (progress.value ?? 0) + steps[tick++ % steps.length]!)
      if (progress.value === 100) {
        stop()
        phase.value = 'done'
      }
    }, 250)
  }, 900)
}

function onPress() {
  stop()
  if (phase.value === 'idle' || phase.value === 'done') {
    start()
  } else {
    phase.value = 'idle'
    progress.value = 0
  }
}

onBeforeUnmount(stop)
</script>

<template>
  <div class="progress-card">
    <span class="progress-card-icon" :data-complete="phase === 'done' ? '' : undefined">
      <PhCheck v-if="phase === 'done'" :size="18" weight="bold" />
      <PhFileZip v-else :size="18" />
    </span>
    <Progress.Root :value="progress" class="progress">
      <Progress.Label class="progress-label">brand-assets.zip</Progress.Label>
      <Progress.Value class="progress-value" />
      <Progress.Track class="progress-track">
        <Progress.Indicator class="progress-indicator" />
      </Progress.Track>
    </Progress.Root>
    <p class="progress-card-status">
      <output data-testid="upload-phase">{{ phaseText[phase] }}</output>
      <span aria-hidden="true">·</span>
      48 MB
    </p>
    <button type="button" class="button progress-card-action" data-size="sm" @click="onPress">
      {{ buttonText }}
    </button>
  </div>
</template>
