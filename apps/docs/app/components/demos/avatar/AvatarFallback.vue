<script setup lang="ts">
import { Avatar } from 'base-vui-core'
import { PhUser } from '@phosphor-icons/vue'
</script>

<template>
  <div class="avatar-row">
    <Avatar.Root class="avatar" data-size="lg">
      <Avatar.Image
        src="/avatars/sofia.jpg"
        alt="Sofia Marin"
        width="56"
        height="56"
        class="avatar-image"
      />
      <Avatar.Fallback :delay="600" class="avatar-fallback">SM</Avatar.Fallback>
    </Avatar.Root>
    <Avatar.Root class="avatar" data-size="lg">
      <Avatar.Image alt="Priya Shah" class="avatar-image" />
      <Avatar.Fallback class="avatar-fallback">PS</Avatar.Fallback>
    </Avatar.Root>
    <Avatar.Root class="avatar" data-size="lg">
      <Avatar.Fallback class="avatar-fallback" role="img" aria-label="Guest">
        <PhUser :size="24" />
      </Avatar.Fallback>
    </Avatar.Root>
  </div>
</template>
