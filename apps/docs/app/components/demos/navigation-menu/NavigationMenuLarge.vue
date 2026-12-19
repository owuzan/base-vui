<script setup lang="ts">
import { NavigationMenu, ScrollArea } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'

const groups = [
  {
    label: 'Inputs',
    items: ['Checkbox', 'Combobox', 'Input', 'Number Field', 'Radio', 'Select', 'Slider', 'Switch'],
  },
  {
    label: 'Overlays',
    items: ['Alert Dialog', 'Dialog', 'Drawer', 'Menu', 'Popover', 'Preview Card', 'Tooltip'],
  },
  {
    label: 'Navigation',
    items: ['Menubar', 'Navigation Menu', 'Tabs', 'Toolbar'],
  },
  {
    label: 'Display',
    items: ['Accordion', 'Avatar', 'Collapsible', 'Meter', 'Progress', 'Scroll Area', 'Toast'],
  },
]

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-')
</script>

<template>
  <NavigationMenu.Root class="navigation-menu">
    <NavigationMenu.List class="navigation-menu-list">
      <NavigationMenu.Item>
        <NavigationMenu.Trigger class="navigation-menu-trigger">
          Components
          <NavigationMenu.Icon class="navigation-menu-icon">
            <PhCaretDown :size="12" weight="bold" />
          </NavigationMenu.Icon>
        </NavigationMenu.Trigger>
        <NavigationMenu.Content class="navigation-menu-content">
          <ScrollArea.Root class="scroll-area">
            <ScrollArea.Viewport class="scroll-area-viewport navigation-menu-scroll-viewport">
              <ScrollArea.Content>
                <section v-for="group in groups" :key="group.label" class="navigation-menu-group">
                  <h3 class="navigation-menu-group-label">{{ group.label }}</h3>
                  <ul class="navigation-menu-columns">
                    <li v-for="item in group.items" :key="item">
                      <NavigationMenu.Link
                        :href="`/components/${slug(item)}`"
                        class="navigation-menu-compact-link"
                      >
                        {{ item }}
                      </NavigationMenu.Link>
                    </li>
                  </ul>
                </section>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
    </NavigationMenu.List>

    <NavigationMenu.Portal>
      <NavigationMenu.Positioner
        class="navigation-menu-positioner"
        :side-offset="10"
        :collision-padding="{ top: 5, bottom: 5, left: 20, right: 20 }"
        :collision-avoidance="{ side: 'none' }"
      >
        <NavigationMenu.Popup class="navigation-menu-popup">
          <NavigationMenu.Viewport class="navigation-menu-viewport" />
        </NavigationMenu.Popup>
      </NavigationMenu.Positioner>
    </NavigationMenu.Portal>
  </NavigationMenu.Root>
</template>
