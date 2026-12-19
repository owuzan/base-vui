<script setup lang="ts">
import { Drawer } from 'base-vui-core'
import { PhList } from '@phosphor-icons/vue'
import { ref } from 'vue'

const frame = ref<HTMLElement | null>(null)
const folders = ['Inbox', 'Starred', 'Sent', 'Drafts', 'Archive']
</script>

<template>
  <div ref="frame" class="drawer-frame">
    <Drawer.Root swipe-direction="right" :modal="false">
      <div class="drawer-frame-app">
        <div class="drawer-frame-bar">
          Inbox
          <Drawer.Trigger
            class="button"
            data-variant="ghost"
            data-shape="square"
            data-size="sm"
            aria-label="Open folders"
          >
            <PhList :size="16" />
          </Drawer.Trigger>
        </div>
        <div class="drawer-frame-body">
          <div class="drawer-frame-card">
            <strong>Swipe in from the right edge</strong>
            Drag the handle with a finger or the mouse to pull out the folders.
          </div>
        </div>
      </div>
      <Drawer.SwipeArea class="drawer-swipe-area">
        <span class="drawer-swipe-hint" />
      </Drawer.SwipeArea>
      <Drawer.Portal :container="frame">
        <Drawer.Backdrop class="drawer-backdrop" />
        <Drawer.Viewport>
          <Drawer.Popup class="drawer-panel">
            <Drawer.Content class="drawer-content">
              <Drawer.Title class="drawer-title">Folders</Drawer.Title>
              <ul class="drawer-list">
                <li v-for="folder in folders" :key="folder" class="drawer-list-item">
                  {{ folder }}
                </li>
              </ul>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  </div>
</template>
