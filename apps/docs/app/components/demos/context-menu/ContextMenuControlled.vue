<script setup lang="ts">
import { ContextMenu, ScrollArea, Switch, type ContextMenuOpenChangeDetails } from 'base-vui-core'
import { PhClipboardText, PhCopy, PhScissors } from '@phosphor-icons/vue'
import { ref } from 'vue'

const open = ref(false)
const enabled = ref(true)
const reason = ref('none')

function onOpenChange(_open: boolean, details: ContextMenuOpenChangeDetails) {
  reason.value = details.reason
}
</script>

<template>
  <div class="context-menu-controls">
    <span id="custom-menu-label" class="context-menu-switch-label">Custom menu</span>
    <Switch.Root v-model:checked="enabled" class="switch" aria-labelledby="custom-menu-label">
      <Switch.Thumb class="switch-thumb" />
    </Switch.Root>
  </div>
  <ContextMenu.Root v-model:open="open" :disabled="!enabled" @open-change="onOpenChange">
    <ContextMenu.Trigger class="context-menu-area">
      <span class="context-menu-area-title">Right click here</span>
      <span class="context-menu-area-hint">
        Turn the custom menu off to get the browser's menu
      </span>
    </ContextMenu.Trigger>
    <ContextMenu.Portal>
      <ContextMenu.Positioner class="positioner">
        <ContextMenu.Popup class="popup context-menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <ContextMenu.Item class="popup-item context-menu-item">
                <PhScissors :size="16" class="context-menu-item-icon" />
                Cut
                <span class="context-menu-shortcut">⌘X</span>
              </ContextMenu.Item>
              <ContextMenu.Item class="popup-item context-menu-item">
                <PhCopy :size="16" class="context-menu-item-icon" />
                Copy
                <span class="context-menu-shortcut">⌘C</span>
              </ContextMenu.Item>
              <ContextMenu.Item class="popup-item context-menu-item" disabled>
                <PhClipboardText :size="16" class="context-menu-item-icon" />
                Paste
                <span class="context-menu-shortcut">⌘V</span>
              </ContextMenu.Item>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </ContextMenu.Popup>
      </ContextMenu.Positioner>
    </ContextMenu.Portal>
  </ContextMenu.Root>
  <p class="demo-readout">
    Open: <output data-testid="open">{{ open }}</output> · Last reason:
    <output data-testid="reason">{{ reason }}</output>
  </p>
</template>
