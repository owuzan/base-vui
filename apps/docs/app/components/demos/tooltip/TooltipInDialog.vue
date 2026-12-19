<script setup lang="ts">
import { Button, Dialog, Menu, Tooltip } from 'base-vui-core'
import { PhCopy, PhGearSix } from '@phosphor-icons/vue'
import { ref } from 'vue'

const link = ref('https://acme.dev/s/q3-roadmap-7f2c')
const linkEnabled = ref(true)
const lastAction = ref('none')

function copy() {
  navigator.clipboard.writeText(link.value).catch(() => {})
  lastAction.value = 'Copied link'
}

function resetLink() {
  link.value = 'https://acme.dev/s/q3-roadmap-91ad'
  linkEnabled.value = true
  lastAction.value = 'Reset link'
}

function disableLink() {
  linkEnabled.value = false
  lastAction.value = 'Disabled link'
}
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Share document</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Share Q3 roadmap</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Anyone with the link can view this document.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <Tooltip.Provider>
            <div class="tooltip-key">
              <span class="tooltip-key-value">
                {{ linkEnabled ? link : 'Link disabled' }}
              </span>
              <Tooltip.Root>
                <Tooltip.Trigger as-child>
                  <Button
                    class="button"
                    data-variant="ghost"
                    data-shape="square"
                    data-size="sm"
                    aria-label="Copy link"
                    :disabled="!linkEnabled"
                    focusable-when-disabled
                    @click="copy"
                  >
                    <PhCopy :size="16" />
                  </Button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Positioner class="positioner" :side-offset="8">
                    <Tooltip.Popup class="tooltip-popup">
                      <Tooltip.Arrow class="tooltip-arrow" />
                      {{ linkEnabled ? 'Copy link' : 'Reset the link to copy it' }}
                    </Tooltip.Popup>
                  </Tooltip.Positioner>
                </Tooltip.Portal>
              </Tooltip.Root>

              <Menu.Root>
                <Tooltip.Root>
                  <Tooltip.Trigger as-child>
                    <Menu.Trigger
                      class="button"
                      data-variant="ghost"
                      data-shape="square"
                      data-size="sm"
                      aria-label="Link settings"
                    >
                      <PhGearSix :size="16" />
                    </Menu.Trigger>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Positioner class="positioner" :side-offset="8">
                      <Tooltip.Popup class="tooltip-popup">
                        <Tooltip.Arrow class="tooltip-arrow" />
                        Link settings
                      </Tooltip.Popup>
                    </Tooltip.Positioner>
                  </Tooltip.Portal>
                </Tooltip.Root>
                <Menu.Portal>
                  <Menu.Positioner class="positioner" align="end" :side-offset="4">
                    <Menu.Popup class="popup">
                      <Menu.Item class="popup-item" @click="resetLink"> Reset link </Menu.Item>
                      <Menu.Item class="popup-item" :disabled="!linkEnabled" @click="disableLink">
                        Disable link
                      </Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            </div>
          </Tooltip.Provider>
          <p class="demo-readout">
            Last action: <output data-testid="share-action">{{ lastAction }}</output>
          </p>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Done</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
