<script setup lang="ts">
import {
  NavigationMenu,
  type NavigationMenuChangeEventDetails,
  type NavigationMenuRootActions,
} from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'
import { ref } from 'vue'

const menu = ref<NavigationMenuRootActions | null>(null)
const popup = ref<{ $el: HTMLElement } | null>(null)
let exit: Animation | undefined

function onValueChange(value: unknown, details: NavigationMenuChangeEventDetails) {
  exit?.cancel()
  if (value !== null) return
  details.preventUnmountOnClose()
  exit = popup.value?.$el.animate(
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'translateY(-12px)' },
    ],
    { duration: 220, easing: 'cubic-bezier(0.4, 0, 1, 1)' },
  )
  exit?.finished.then(
    () => menu.value?.unmount(),
    () => {},
  )
}

const links = [
  { href: '#blog', title: 'Blog', description: 'Product news and engineering deep dives.' },
  { href: '#events', title: 'Events', description: 'Meetups, webinars and conference talks.' },
  { href: '#careers', title: 'Careers', description: 'Join the team building the platform.' },
]
</script>

<template>
  <NavigationMenu.Root ref="menu" class="navigation-menu" @value-change="onValueChange">
    <NavigationMenu.List class="navigation-menu-list">
      <NavigationMenu.Item>
        <NavigationMenu.Trigger class="navigation-menu-trigger">
          Company
          <NavigationMenu.Icon class="navigation-menu-icon">
            <PhCaretDown :size="12" weight="bold" />
          </NavigationMenu.Icon>
        </NavigationMenu.Trigger>
        <NavigationMenu.Content class="navigation-menu-content">
          <ul class="navigation-menu-links" data-columns="1">
            <li v-for="link in links" :key="link.href">
              <NavigationMenu.Link :href="link.href" class="navigation-menu-link" close-on-click>
                <span class="navigation-menu-link-text">
                  <span class="navigation-menu-link-title">{{ link.title }}</span>
                  <span class="navigation-menu-link-description">{{ link.description }}</span>
                </span>
              </NavigationMenu.Link>
            </li>
          </ul>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
    </NavigationMenu.List>

    <NavigationMenu.Portal>
      <NavigationMenu.Positioner
        class="navigation-menu-positioner"
        :side-offset="10"
        :collision-padding="{ top: 5, bottom: 5, left: 20, right: 20 }"
      >
        <NavigationMenu.Popup ref="popup" class="navigation-menu-popup" data-motion="script">
          <NavigationMenu.Viewport class="navigation-menu-viewport" />
        </NavigationMenu.Popup>
      </NavigationMenu.Positioner>
    </NavigationMenu.Portal>
  </NavigationMenu.Root>
</template>
