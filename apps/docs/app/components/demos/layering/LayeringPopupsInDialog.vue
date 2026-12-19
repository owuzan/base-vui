<script setup lang="ts">
import { Dialog, Popover, Select, Tooltip, type DialogOpenChangeDetails } from 'base-vui-core'
import { PhCaretUpDown, PhCheck, PhCopy, PhQuestion } from '@phosphor-icons/vue'
import { ref } from 'vue'

const regions = { 'eu-west': 'EU West', 'us-east': 'US East', 'ap-south': 'Asia Pacific' }
const region = ref('eu-west')
const closedBy = ref('not closed yet')

function onOpenChange(open: boolean, details: DialogOpenChangeDetails) {
  if (!open) closedBy.value = details.reason
}
</script>

<template>
  <div class="layering-stack">
    <Dialog.Root @open-change="onOpenChange">
      <Dialog.Trigger class="button">Deploy settings</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">Deploy settings</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Choose where production builds run.
            </Dialog.Description>
          </div>
          <div class="dialog-body">
            <div class="layering-field">
              <div class="layering-label-row">
                <span id="layering-region-label" class="field-label">Region</span>
                <Popover.Root>
                  <Popover.Trigger
                    class="button layering-help"
                    data-variant="ghost"
                    data-shape="square"
                    data-size="sm"
                    aria-label="About regions"
                  >
                    <PhQuestion :size="14" />
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Positioner class="positioner" :side-offset="6">
                      <Popover.Popup class="popup layering-popover">
                        <Popover.Title class="layering-popover-title">Regions</Popover.Title>
                        <Popover.Description class="layering-popover-text">
                          Functions run in the region closest to your database. Static assets are
                          served from every edge location.
                        </Popover.Description>
                      </Popover.Popup>
                    </Popover.Positioner>
                  </Popover.Portal>
                </Popover.Root>
              </div>
              <Select.Root v-model="region" :items="regions">
                <Select.Trigger
                  class="button layering-select-trigger"
                  aria-labelledby="layering-region-label"
                >
                  <Select.Value />
                  <Select.Icon class="layering-select-icon">
                    <PhCaretUpDown :size="16" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner class="positioner">
                    <Select.Popup class="popup layering-select-popup">
                      <Select.List>
                        <Select.Item
                          v-for="(label, value) in regions"
                          :key="value"
                          :value
                          class="popup-item"
                        >
                          <Select.ItemText>{{ label }}</Select.ItemText>
                          <Select.ItemIndicator class="popup-item-indicator">
                            <PhCheck :size="16" />
                          </Select.ItemIndicator>
                        </Select.Item>
                      </Select.List>
                    </Select.Popup>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
            </div>
            <div class="layering-field">
              <span class="field-label">Deploy hook</span>
              <div class="layering-hook">
                <code class="layering-hook-url">https://api.acme.dev/hooks/d7f2</code>
                <Tooltip.Root>
                  <Tooltip.Trigger
                    class="button"
                    data-variant="ghost"
                    data-shape="square"
                    data-size="sm"
                    aria-label="Copy deploy hook"
                  >
                    <PhCopy :size="14" />
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Positioner class="positioner" :side-offset="6">
                      <Tooltip.Popup class="tooltip-popup">Copy deploy hook</Tooltip.Popup>
                    </Tooltip.Positioner>
                  </Tooltip.Portal>
                </Tooltip.Root>
              </div>
            </div>
          </div>
          <div class="dialog-footer">
            <Dialog.Close class="button">Cancel</Dialog.Close>
            <Dialog.Close class="button" data-variant="primary">Save</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
    <p class="demo-readout">
      Dialog closed by: <output data-testid="layering-closed-by">{{ closedBy }}</output>
    </p>
  </div>
</template>
