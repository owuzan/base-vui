<script setup lang="ts">
import { Avatar } from 'base-vui-core'
</script>

<template>
  <div class="avatar-row">
    <Avatar.Root class="avatar">
      <Avatar.Image
        src="/avatars/maya.jpg"
        alt="Maya Collins"
        width="40"
        height="40"
        class="avatar-image"
      />
      <Avatar.Fallback class="avatar-fallback">MC</Avatar.Fallback>
    </Avatar.Root>
    <Avatar.Root class="avatar">
      <Avatar.Image
        src="/avatars/daniel.jpg"
        alt="Daniel Reyes"
        width="40"
        height="40"
        class="avatar-image"
      />
      <Avatar.Fallback class="avatar-fallback">DR</Avatar.Fallback>
    </Avatar.Root>
    <Avatar.Root class="avatar">
      <Avatar.Fallback class="avatar-fallback">PS</Avatar.Fallback>
    </Avatar.Root>
  </div>
</template>
