<script setup lang="ts">
import { Menu, Tooltip } from 'base-vui'
import { PhCopy, PhDotsThree, PhPencilSimple, PhTrash } from '@phosphor-icons/vue'
import { ref } from 'vue'

const lastAction = ref('none')
</script>

<template>
  <div class="styling-stack">
    <div class="styling-file">
      <span class="styling-file-name">quarterly-report.pdf</span>
      <Menu.Root>
        <Tooltip.Root>
          <Tooltip.Trigger as-child>
            <Menu.Trigger
              class="button"
              data-variant="ghost"
              data-shape="square"
              aria-label="More actions"
            >
              <PhDotsThree :size="18" weight="bold" />
            </Menu.Trigger>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner class="positioner" :side-offset="6">
              <Tooltip.Popup class="styling-tooltip">More actions</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
        <Menu.Portal>
          <Menu.Positioner class="positioner" align="end" :side-offset="6">
            <Menu.Popup class="popup styling-actions-popup">
              <Menu.Item class="popup-item styling-action" @click="lastAction = 'rename'">
                <PhPencilSimple :size="16" />
                Rename
              </Menu.Item>
              <Menu.Item class="popup-item styling-action" @click="lastAction = 'duplicate'">
                <PhCopy :size="16" />
                Duplicate
              </Menu.Item>
              <Menu.Separator class="popup-separator" />
              <Menu.Item
                class="popup-item styling-action"
                data-variant="danger"
                @click="lastAction = 'delete'"
              >
                <PhTrash :size="16" />
                Delete
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
    <p class="demo-readout">
      Last action <output data-testid="last-action">{{ lastAction }}</output>
    </p>
  </div>
</template>
