<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, type ImageLoadingStatus } from 'base-vui-core'

const GOOD =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="#6366f1"/><circle cx="24" cy="20" r="9" fill="#fff"/></svg>',
  )
const src = ref(GOOD)
const status = ref<ImageLoadingStatus>('idle')
</script>

<template>
  <section class="demo-section">
    <h3>Image, error fallback, delayed fallback</h3>
    <div class="demo-row">
      <Avatar.Root class="avatar">
        <Avatar.Image
          class="image"
          :src="src"
          alt="User"
          @loading-status-change="status = $event"
        />
        <Avatar.Fallback class="fallback">LT</Avatar.Fallback>
      </Avatar.Root>
      <Avatar.Root class="avatar">
        <Avatar.Image class="image" src="/does-not-exist.png" alt="Broken" />
        <Avatar.Fallback class="fallback">ER</Avatar.Fallback>
      </Avatar.Root>
      <Avatar.Root class="avatar">
        <Avatar.Fallback class="fallback" :delay="1000">1s</Avatar.Fallback>
      </Avatar.Root>
      <button type="button" @click="src = src ? '' : GOOD">Toggle src</button>
      <span>status: {{ status }}</span>
    </div>
  </section>
  <section class="demo-section">
    <h3>keepMounted: loads in place with loading="lazy"</h3>
    <div class="demo-row">
      <Avatar.Root class="avatar">
        <Avatar.Image class="image in-place" :src="GOOD" keep-mounted loading="lazy" alt="Lazy" />
        <Avatar.Fallback class="fallback">LZ</Avatar.Fallback>
      </Avatar.Root>
    </div>
  </section>
</template>

<style scoped>
.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  overflow: hidden;
  border-radius: 50%;
  background: #e5e7eb;
  vertical-align: middle;
}
.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: opacity 200ms;
}
.image[data-starting-style],
.image[data-ending-style] {
  opacity: 0;
}
.in-place[data-loading],
.in-place[data-error] {
  opacity: 0;
}
.fallback {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}
</style>
