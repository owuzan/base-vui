<script setup lang="ts">
import { Avatar, type ImageLoadingStatus } from 'base-vui-core'
import { PhUploadSimple } from '@phosphor-icons/vue'
import { onBeforeUnmount, ref } from 'vue'

const photo = ref<string>()
const status = ref<ImageLoadingStatus>('idle')

function setPhoto(url?: string) {
  if (photo.value) URL.revokeObjectURL(photo.value)
  photo.value = url
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) setPhoto(URL.createObjectURL(file))
  input.value = ''
}

onBeforeUnmount(() => setPhoto())
</script>

<template>
  <div class="avatar-profile">
    <Avatar.Root class="avatar" data-size="xl">
      <Avatar.Image
        :src="photo"
        alt="Your profile photo"
        class="avatar-image"
        @loading-status-change="status = $event"
      />
      <Avatar.Fallback class="avatar-fallback">JD</Avatar.Fallback>
    </Avatar.Root>
    <div class="avatar-profile-text">
      <span class="avatar-name">Jordan Diaz</span>
      <div class="avatar-profile-actions">
        <label class="button avatar-upload" data-size="sm">
          <PhUploadSimple :size="14" />
          Upload photo
          <input type="file" accept="image/*" class="avatar-upload-input" @change="onFileChange" />
        </label>
        <button
          type="button"
          class="button"
          data-size="sm"
          data-variant="ghost"
          :disabled="!photo"
          @click="setPhoto()"
        >
          Remove
        </button>
      </div>
    </div>
  </div>
  <p class="demo-readout">
    Image status: <output data-testid="avatar-status">{{ status }}</output>
  </p>
</template>
