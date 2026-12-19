<script setup lang="ts">
import { Menu, ScrollArea } from 'base-vui-core'
import {
  PhArrowSquareOut,
  PhBookOpenText,
  PhCaretDown,
  PhChatCircle,
  PhGithubLogo,
} from '@phosphor-icons/vue'

const links = [
  { label: 'Base UI docs', href: 'https://base-ui.com', icon: PhBookOpenText },
  { label: 'Source on GitHub', href: 'https://github.com/mui/base-ui', icon: PhGithubLogo },
  { label: 'Discussions', href: 'https://github.com/mui/base-ui/discussions', icon: PhChatCircle },
]
</script>

<template>
  <Menu.Root>
    <Menu.Trigger class="button menu-trigger" data-variant="ghost" open-on-hover>
      Resources
      <PhCaretDown :size="14" class="menu-trigger-icon" />
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner class="positioner" align="start" :side-offset="6">
        <Menu.Popup class="popup menu-popup">
          <ScrollArea.Root class="popup-scroll">
            <ScrollArea.Viewport class="popup-viewport">
              <Menu.LinkItem
                v-for="link in links"
                :key="link.href"
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
                class="popup-item menu-item"
              >
                <component :is="link.icon" :size="16" class="menu-item-icon" />
                {{ link.label }}
                <PhArrowSquareOut :size="14" class="menu-item-end" />
              </Menu.LinkItem>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
</template>
