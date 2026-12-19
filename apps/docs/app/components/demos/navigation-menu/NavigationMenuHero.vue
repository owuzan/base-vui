<script setup lang="ts">
import { NavigationMenu } from 'base-vui-core'
import { PhCaretDown, PhChartLine, PhLightning, PhPlugs, PhShieldCheck } from '@phosphor-icons/vue'

const products = [
  {
    href: '#analytics',
    title: 'Analytics',
    description: 'Dashboards and funnels built from your events.',
    icon: PhChartLine,
  },
  {
    href: '#automations',
    title: 'Automations',
    description: 'Run workflows when something changes.',
    icon: PhLightning,
  },
  {
    href: '#integrations',
    title: 'Integrations',
    description: 'Connect the tools your team already uses.',
    icon: PhPlugs,
  },
  {
    href: '#security',
    title: 'Security',
    description: 'SSO, audit logs and fine-grained roles.',
    icon: PhShieldCheck,
  },
]

const resources = [
  {
    href: '#docs',
    title: 'Documentation',
    description: 'Guides and API references for every product.',
  },
  {
    href: '#changelog',
    title: 'Changelog',
    description: 'New features and fixes, shipped every week.',
  },
  {
    href: '#community',
    title: 'Community',
    description: 'Ask questions and share what you have built.',
  },
]
</script>

<template>
  <NavigationMenu.Root class="navigation-menu">
    <NavigationMenu.List class="navigation-menu-list">
      <NavigationMenu.Item>
        <NavigationMenu.Trigger class="navigation-menu-trigger">
          Products
          <NavigationMenu.Icon class="navigation-menu-icon">
            <PhCaretDown :size="12" weight="bold" />
          </NavigationMenu.Icon>
        </NavigationMenu.Trigger>
        <NavigationMenu.Content class="navigation-menu-content">
          <ul class="navigation-menu-links" data-columns="2">
            <li v-for="link in products" :key="link.href">
              <NavigationMenu.Link :href="link.href" class="navigation-menu-link">
                <span class="navigation-menu-link-icon">
                  <component :is="link.icon" :size="16" />
                </span>
                <span class="navigation-menu-link-text">
                  <span class="navigation-menu-link-title">{{ link.title }}</span>
                  <span class="navigation-menu-link-description">{{ link.description }}</span>
                </span>
              </NavigationMenu.Link>
            </li>
          </ul>
        </NavigationMenu.Content>
      </NavigationMenu.Item>

      <NavigationMenu.Item>
        <NavigationMenu.Trigger class="navigation-menu-trigger">
          Resources
          <NavigationMenu.Icon class="navigation-menu-icon">
            <PhCaretDown :size="12" weight="bold" />
          </NavigationMenu.Icon>
        </NavigationMenu.Trigger>
        <NavigationMenu.Content class="navigation-menu-content">
          <ul class="navigation-menu-links" data-columns="1">
            <li v-for="link in resources" :key="link.href">
              <NavigationMenu.Link :href="link.href" class="navigation-menu-link">
                <span class="navigation-menu-link-text">
                  <span class="navigation-menu-link-title">{{ link.title }}</span>
                  <span class="navigation-menu-link-description">{{ link.description }}</span>
                </span>
              </NavigationMenu.Link>
            </li>
          </ul>
        </NavigationMenu.Content>
      </NavigationMenu.Item>

      <NavigationMenu.Item>
        <NavigationMenu.Link href="#pricing" class="navigation-menu-trigger">
          Pricing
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
          <NavigationMenu.Arrow class="navigation-menu-arrow">
            <svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true">
              <path class="navigation-menu-arrow-fill" d="M0 10 9 1.5a1.5 1.5 0 0 1 2 0L20 10Z" />
              <path
                class="navigation-menu-arrow-outline"
                d="M0 10 9 1.5a1.5 1.5 0 0 1 2 0L20 10h-1.5L10.3 2.3a.5.5 0 0 0-.6 0L1.5 10Z"
              />
            </svg>
          </NavigationMenu.Arrow>
          <NavigationMenu.Viewport class="navigation-menu-viewport" />
        </NavigationMenu.Popup>
      </NavigationMenu.Positioner>
    </NavigationMenu.Portal>
  </NavigationMenu.Root>
</template>
