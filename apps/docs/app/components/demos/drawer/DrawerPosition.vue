<script setup lang="ts">
import { Drawer } from 'base-vui-core'

const sheets = [
  { direction: 'up', label: 'Top' },
  { direction: 'down', label: 'Bottom' },
] as const
const panels = [
  { direction: 'left', label: 'Left' },
  { direction: 'right', label: 'Right' },
] as const
</script>

<template>
  <Drawer.Root v-for="sheet in sheets" :key="sheet.direction" :swipe-direction="sheet.direction">
    <Drawer.Trigger class="button">{{ sheet.label }}</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop class="drawer-backdrop" />
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-sheet">
          <Drawer.Content class="drawer-content">
            <Drawer.Title class="drawer-title">{{ sheet.label }} drawer</Drawer.Title>
            <Drawer.Description class="drawer-description">
              Swipe {{ sheet.direction }} or press Escape to close.
            </Drawer.Description>
            <Drawer.Close class="button">Close</Drawer.Close>
          </Drawer.Content>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
  <Drawer.Root v-for="panel in panels" :key="panel.direction" :swipe-direction="panel.direction">
    <Drawer.Trigger class="button">{{ panel.label }}</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop class="drawer-backdrop" />
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-panel">
          <Drawer.Content class="drawer-content">
            <Drawer.Title class="drawer-title">{{ panel.label }} drawer</Drawer.Title>
            <Drawer.Description class="drawer-description">
              Swipe {{ panel.direction }} or press Escape to close.
            </Drawer.Description>
            <Drawer.Close class="button">Close</Drawer.Close>
          </Drawer.Content>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
</template>
