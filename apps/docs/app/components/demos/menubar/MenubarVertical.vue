<script setup lang="ts">
import { Menu, Menubar, ScrollArea } from 'base-vui-core'
import { PhCaretRight, PhCreditCard, PhFolderSimple, PhUsers } from '@phosphor-icons/vue'
import { ref } from 'vue'

const sections = [
  {
    label: 'Projects',
    icon: PhFolderSimple,
    items: ['New project', 'Import repository', 'View archived'],
  },
  { label: 'Team', icon: PhUsers, items: ['Invite members', 'Manage roles', 'Audit log'] },
  { label: 'Billing', icon: PhCreditCard, items: ['Invoices', 'Usage', 'Payment methods'] },
]
const lastCommand = ref('none')
</script>

<template>
  <Menubar class="menubar" orientation="vertical">
    <Menu.Root v-for="section in sections" :key="section.label">
      <Menu.Trigger class="menubar-trigger">
        <component :is="section.icon" :size="16" class="menubar-trigger-icon" />
        {{ section.label }}
        <PhCaretRight :size="14" class="menubar-item-end" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner class="positioner" :side-offset="8" :align-offset="-4">
          <Menu.Popup class="popup menubar-popup">
            <ScrollArea.Root class="popup-scroll">
              <ScrollArea.Viewport class="popup-viewport">
                <Menu.Item
                  v-for="item in section.items"
                  :key="item"
                  class="popup-item menubar-item"
                  @click="lastCommand = item"
                >
                  {{ item }}
                </Menu.Item>
              </ScrollArea.Viewport>
              <ScrollArea.Scrollbar class="scrollbar">
                <ScrollArea.Thumb class="scrollbar-thumb" />
              </ScrollArea.Scrollbar>
            </ScrollArea.Root>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  </Menubar>
  <p class="demo-readout">
    Last command: <output data-testid="vertical-command">{{ lastCommand }}</output>
  </p>
</template>
