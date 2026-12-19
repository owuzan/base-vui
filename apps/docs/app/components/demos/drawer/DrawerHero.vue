<script setup lang="ts">
import { Drawer } from 'base-vui-core'

const people = [
  { initials: 'AK', name: 'Ada Kaya', role: 'Owner' },
  { initials: 'ML', name: 'Mert Lale', role: 'Can edit' },
  { initials: 'SN', name: 'Selin Naz', role: 'Can view' },
]
</script>

<template>
  <Drawer.Root>
    <Drawer.Trigger class="button">Share project</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop class="drawer-backdrop" />
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-sheet">
          <div class="drawer-handle" />
          <Drawer.Content class="drawer-content">
            <div class="drawer-heading">
              <Drawer.Title class="drawer-title">Share project</Drawer.Title>
              <Drawer.Description class="drawer-description">
                People with access can open the dashboard and its deployments.
              </Drawer.Description>
            </div>
            <ul class="drawer-list">
              <li v-for="person in people" :key="person.name" class="drawer-list-item">
                <span class="drawer-avatar" aria-hidden="true">{{ person.initials }}</span>
                {{ person.name }}
                <span class="drawer-list-meta">{{ person.role }}</span>
              </li>
            </ul>
          </Drawer.Content>
          <div class="drawer-footer">
            <Drawer.Close class="button" data-variant="primary">Done</Drawer.Close>
          </div>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
</template>
