<script setup lang="ts">
import { Menu, Toolbar } from 'base-vui'
import {
  PhArchive,
  PhCaretDown,
  PhDotsThree,
  PhEnvelopeOpen,
  PhFolderSimple,
  PhStar,
  PhTag,
  PhTrash,
} from '@phosphor-icons/vue'
import { ref } from 'vue'

const folders = ['Invoices', 'Receipts', 'Travel']
const lastAction = ref('none')
</script>

<template>
  <div class="toolbar-stack">
    <Toolbar.Root class="toolbar" aria-label="Message actions">
      <Toolbar.Group class="toolbar-group" aria-label="Organize">
        <Toolbar.Button class="toolbar-button" @click="lastAction = 'Archived'">
          <PhArchive :size="16" class="toolbar-button-icon" />
          Archive
        </Toolbar.Button>
        <Toolbar.Button
          class="toolbar-button"
          data-variant="destructive"
          @click="lastAction = 'Deleted'"
        >
          <PhTrash :size="16" />
          Delete
        </Toolbar.Button>
      </Toolbar.Group>

      <Toolbar.Separator class="toolbar-separator" />

      <Menu.Root>
        <Toolbar.Button as-child>
          <Menu.Trigger class="toolbar-button">
            <PhFolderSimple :size="16" class="toolbar-button-icon" />
            Move to
            <PhCaretDown :size="14" class="toolbar-button-icon" />
          </Menu.Trigger>
        </Toolbar.Button>
        <Menu.Portal>
          <Menu.Positioner class="positioner" :side-offset="6" align="start">
            <Menu.Popup class="popup toolbar-menu-popup">
              <Menu.Item
                v-for="folder in folders"
                :key="folder"
                class="popup-item toolbar-menu-item"
                @click="lastAction = `Moved to ${folder}`"
              >
                <PhFolderSimple :size="16" class="toolbar-menu-item-icon" />
                {{ folder }}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      <Menu.Root>
        <Toolbar.Button as-child>
          <Menu.Trigger class="toolbar-button" data-shape="square" aria-label="More actions">
            <PhDotsThree :size="18" weight="bold" />
          </Menu.Trigger>
        </Toolbar.Button>
        <Menu.Portal>
          <Menu.Positioner class="positioner" :side-offset="6" align="end">
            <Menu.Popup class="popup toolbar-menu-popup">
              <Menu.Item
                class="popup-item toolbar-menu-item"
                @click="lastAction = 'Marked as unread'"
              >
                <PhEnvelopeOpen :size="16" class="toolbar-menu-item-icon" />
                Mark as unread
              </Menu.Item>
              <Menu.Item class="popup-item toolbar-menu-item" @click="lastAction = 'Starred'">
                <PhStar :size="16" class="toolbar-menu-item-icon" />
                Star
              </Menu.Item>
              <Menu.Separator class="popup-separator" />
              <Menu.Item class="popup-item toolbar-menu-item" disabled>
                <PhTag :size="16" class="toolbar-menu-item-icon" />
                Add label
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </Toolbar.Root>

    <p class="demo-readout">
      Last action: <output data-testid="menu-action">{{ lastAction }}</output>
    </p>
  </div>
</template>
