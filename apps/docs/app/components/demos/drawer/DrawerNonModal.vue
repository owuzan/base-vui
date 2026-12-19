<script setup lang="ts">
import { Drawer } from 'base-vui-core'
import { PhMusicNotes, PhPause, PhPlay, PhX } from '@phosphor-icons/vue'
import { ref } from 'vue'

const playing = ref(false)
</script>

<template>
  <Drawer.Root :modal="false" disable-pointer-dismissal swipe-direction="right">
    <Drawer.Trigger class="button" @click="playing = true">Play album</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-panel drawer-mini">
          <div class="drawer-mini-row">
            <span class="drawer-cover" aria-hidden="true"><PhMusicNotes :size="20" /></span>
            <div class="drawer-mini-text">
              <Drawer.Title class="drawer-title">Blue Hour</Drawer.Title>
              <Drawer.Description class="drawer-description">
                Track 3 of 9 · {{ playing ? 'Playing' : 'Paused' }}
              </Drawer.Description>
            </div>
            <button
              type="button"
              class="button"
              data-variant="ghost"
              data-shape="square"
              :aria-label="playing ? 'Pause' : 'Play'"
              @click="playing = !playing"
            >
              <PhPause v-if="playing" :size="18" weight="fill" />
              <PhPlay v-else :size="18" weight="fill" />
            </button>
            <Drawer.Close
              class="button"
              data-variant="ghost"
              data-shape="square"
              aria-label="Close player"
              @click="playing = false"
            >
              <PhX :size="16" />
            </Drawer.Close>
          </div>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
</template>
