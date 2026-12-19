<script setup lang="ts">
import { Drawer, ScrollArea, type DrawerSnapPoint } from 'base-vui-core'
import { ref } from 'vue'

const snapPoints: DrawerSnapPoint[] = ['16rem', 1]
const snapPoint = ref<DrawerSnapPoint | null>('16rem')

const updates = [
  { time: '14:32', text: 'Out for delivery from Kadıköy hub' },
  { time: '09:05', text: 'Arrived at Kadıköy hub' },
  { time: '03:40', text: 'Departed Ankara sorting center' },
  { time: 'Mon 22:18', text: 'Arrived at Ankara sorting center' },
  { time: 'Mon 17:02', text: 'Picked up by courier' },
  { time: 'Mon 15:44', text: 'Label created' },
  { time: 'Mon 15:40', text: 'Payment confirmed' },
  { time: 'Mon 15:39', text: 'Order placed' },
]
</script>

<template>
  <Drawer.Root v-model:snap-point="snapPoint" :snap-points="snapPoints">
    <Drawer.Trigger class="button">Track order</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop class="drawer-backdrop" />
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-sheet drawer-snap">
          <div class="drawer-handle" />
          <div class="drawer-content">
            <div class="drawer-heading">
              <Drawer.Title class="drawer-title">Arriving today, 15:00–17:00</Drawer.Title>
              <Drawer.Description class="drawer-description">
                Order #48213 · 3 items · Drag up for the full history.
              </Drawer.Description>
            </div>
            <div class="drawer-progress" aria-hidden="true">
              <div class="drawer-progress-bar" />
            </div>
          </div>
          <ScrollArea.Root class="scroll-area drawer-scroll">
            <ScrollArea.Viewport class="scroll-area-viewport" aria-label="Shipping history">
              <ScrollArea.Content>
                <div class="drawer-content">
                  <ul class="drawer-list">
                    <li v-for="update in updates" :key="update.time" class="drawer-list-item">
                      {{ update.text }}
                      <span class="drawer-list-meta">{{ update.time }}</span>
                    </li>
                  </ul>
                </div>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
  <p class="demo-readout">
    Snap point: <output data-testid="snap-point">{{ snapPoint ?? 'none' }}</output>
  </p>
</template>
