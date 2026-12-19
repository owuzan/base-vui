<script setup lang="ts">
import { Button, Dialog, Tooltip } from 'base-vui-core'
import { PhLinkSimple, PhShareNetwork } from '@phosphor-icons/vue'
import { ref } from 'vue'

const shared = ref(0)
</script>

<template>
  <div class="composition-stack">
    <div class="composition-document">
      <span class="composition-document-name">Q3 planning</span>
      <Dialog.Root>
        <Tooltip.Root>
          <Tooltip.Trigger as-child>
            <Dialog.Trigger as-child>
              <Button class="button" data-variant="ghost" data-shape="square" aria-label="Share">
                <PhShareNetwork :size="18" />
              </Button>
            </Dialog.Trigger>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner class="positioner" :side-offset="8">
              <Tooltip.Popup class="tooltip-popup">Share</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
        <Dialog.Portal>
          <Dialog.Backdrop class="dialog-backdrop" />
          <Dialog.Popup class="dialog-popup">
            <div class="dialog-header">
              <Dialog.Title class="dialog-title">Share document</Dialog.Title>
              <Dialog.Description class="dialog-description">
                Anyone with the link can view Q3 planning.
              </Dialog.Description>
            </div>
            <div class="dialog-body">
              <div class="composition-link">
                <PhLinkSimple :size="16" />
                <span class="composition-link-url">acme.dev/d/q3-planning</span>
              </div>
            </div>
            <div class="dialog-footer">
              <Dialog.Close class="button">Cancel</Dialog.Close>
              <Dialog.Close class="button" data-variant="primary" @click="shared++">
                Copy link
              </Dialog.Close>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
    <p class="demo-readout">
      Links copied <output data-testid="composition-shared">{{ shared }}</output>
    </p>
  </div>
</template>
