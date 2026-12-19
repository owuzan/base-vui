<script setup lang="ts">
import { Avatar } from 'base-vui-core'
import { ref } from 'vue'

const status = ref('idle')
</script>

<template>
  <div class="avatar-profile">
    <Avatar.Root class="avatar" data-size="lg">
      <Avatar.Image
        src="/avatars/sofia.jpg"
        alt="Sofia Marin"
        width="56"
        height="56"
        class="avatar-image"
        @loading-status-change="status = $event"
      />
      <Avatar.Fallback class="avatar-fallback">SM</Avatar.Fallback>
    </Avatar.Root>
    <div class="avatar-profile-text">
      <span class="avatar-name">Sofia Marin</span>
      <span class="avatar-email">sofia@acme.dev</span>
    </div>
  </div>
  <p class="demo-readout">
    Image status: <output data-testid="avatar-status">{{ status }}</output>
  </p>
</template>
