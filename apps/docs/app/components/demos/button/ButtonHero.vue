<script setup lang="ts">
import { Button } from 'base-vui-core'
import { PhDotsThree, PhEye, PhRocketLaunch } from '@phosphor-icons/vue'
</script>

<template>
  <div class="button-row">
    <Button class="button" data-variant="primary">
      <PhRocketLaunch :size="16" />
      Deploy
    </Button>
    <Button class="button">
      <PhEye :size="16" />
      Preview
    </Button>
    <Button class="button" data-variant="ghost" data-shape="square" aria-label="More actions">
      <PhDotsThree :size="18" weight="bold" />
    </Button>
  </div>
</template>
