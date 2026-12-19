<script setup lang="ts">
import { Popover } from 'base-vui-core'

const services = [
  { name: 'API', status: 'operational' },
  { name: 'Dashboard', status: 'operational' },
  { name: 'Builds', status: 'degraded' },
  { name: 'Edge network', status: 'operational' },
]
</script>

<template>
  <Popover.Root>
    <Popover.Trigger
      class="button popover-trigger"
      data-variant="ghost"
      open-on-hover
      :delay="200"
      :close-delay="150"
    >
      <span class="popover-status-dot" data-status="degraded" />
      Builds degraded
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner class="positioner" side="top" :side-offset="10">
        <Popover.Popup class="popup popover-popup">
          <Popover.Arrow class="popup-arrow" />
          <Popover.Title class="popover-title">System status</Popover.Title>
          <Popover.Description class="popover-description">
            Builds are queuing longer than usual. Updated 2 minutes ago.
          </Popover.Description>
          <ul class="popover-status-list">
            <li v-for="service in services" :key="service.name" class="popover-status">
              <span class="popover-status-dot" :data-status="service.status" />
              <span class="popover-status-label">{{ service.name }}</span>
              <span class="popover-status-state">{{ service.status }}</span>
            </li>
          </ul>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
