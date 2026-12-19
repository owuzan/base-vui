<script setup lang="ts">
import { Button } from 'base-vui-core'
import { PhCloudArrowUp } from '@phosphor-icons/vue'
import { ref } from 'vue'

const opened = ref(0)
</script>

<template>
  <div class="button-stack">
    <Button
      as="div"
      :native-button="false"
      class="button-tile"
      aria-label="Upload files"
      @click="opened++"
    >
      <PhCloudArrowUp class="button-tile-icon" :size="24" />
      <div class="button-tile-text">
        <strong class="button-tile-title">Upload files</strong>
        <span class="button-tile-description">PNG, JPG or PDF, up to 10 MB each</span>
      </div>
    </Button>
    <p class="demo-readout">
      File picker opened <output data-testid="upload-opened">{{ opened }}</output> times
    </p>
  </div>
</template>
