<script setup lang="ts">
import { PhFloppyDisk } from '@phosphor-icons/vue'
import { mergeProps } from 'base-vui-core'
import { computed, ref } from 'vue'

const saves = ref(0)
const tracked = ref(0)

const buttonProps = computed(() =>
  mergeProps({ type: 'button', onClick: () => saves.value++ }, (props) => ({
    ...props,
    onClick(event: MouseEvent) {
      if (typeof props.onClick === 'function') props.onClick(event)
      tracked.value++
    },
  })),
)
</script>

<template>
  <div class="demo-form">
    <button class="button" data-variant="primary" v-bind="buttonProps">
      <PhFloppyDisk :size="16" />
      Save draft
    </button>
    <p class="demo-readout">
      Saved <output data-testid="saves">{{ saves }}</output> times, tracked
      <output data-testid="tracked">{{ tracked }}</output> clicks
    </p>
  </div>
</template>
