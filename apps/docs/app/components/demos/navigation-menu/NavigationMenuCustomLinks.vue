<script setup lang="ts">
import { NavigationMenu } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const pages = [
  {
    to: '/',
    title: 'Introduction',
    description: 'What base-vui is and how it relates to Base UI.',
  },
  { to: '/components/select', title: 'Select', description: 'Pick a value from a list.' },
  {
    to: '/components/navigation-menu',
    title: 'Navigation Menu',
    description: 'Links and menus for site navigation.',
  },
]
</script>

<template>
  <NavigationMenu.Root class="navigation-menu">
    <NavigationMenu.List class="navigation-menu-list">
      <NavigationMenu.Item>
        <NavigationMenu.Trigger class="navigation-menu-trigger">
          Docs
          <NavigationMenu.Icon class="navigation-menu-icon">
            <PhCaretDown :size="12" weight="bold" />
          </NavigationMenu.Icon>
        </NavigationMenu.Trigger>
        <NavigationMenu.Content class="navigation-menu-content">
          <ul class="navigation-menu-links" data-columns="1">
            <li v-for="page in pages" :key="page.to">
              <NavigationMenu.Link
                as-child
                :active="route.path === page.to"
                class="navigation-menu-link"
                close-on-click
              >
                <RouterLink :to="page.to">
                  <span class="navigation-menu-link-text">
                    <span class="navigation-menu-link-title">{{ page.title }}</span>
                    <span class="navigation-menu-link-description">{{ page.description }}</span>
                  </span>
                </RouterLink>
              </NavigationMenu.Link>
            </li>
          </ul>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
      <NavigationMenu.Item>
        <NavigationMenu.Link
          as-child
          :active="route.path === '/guides/installation'"
          class="navigation-menu-trigger"
        >
          <RouterLink to="/guides/installation">Installation</RouterLink>
        </NavigationMenu.Link>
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
