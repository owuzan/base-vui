<script setup lang="ts">
import { Popover } from 'base-vui-core'
import { PhShareNetwork } from '@phosphor-icons/vue'
</script>

<template>
  <Popover.Root>
    <Popover.Trigger class="button">
      <PhShareNetwork :size="16" />
      Share
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner class="positioner" :side-offset="8">
        <Popover.Popup class="styling-share-popup">
          <Popover.Title class="styling-share-title">Share this dashboard</Popover.Title>
          <Popover.Description class="styling-share-description">
            Anyone with the link can view it. Editing still needs an invite.
          </Popover.Description>
          <input
            class="input"
            aria-label="Link"
            readonly
            value="https://acme.dev/d/traffic-overview"
          />
          <div class="styling-share-footer">
            <Popover.Close class="button" data-size="sm">Done</Popover.Close>
          </div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
