<script setup lang="ts">
import { NavigationMenu } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'

const audiences = [
  {
    value: 'startups',
    label: 'Startups',
    hint: 'Launch fast, pay as you grow.',
    links: [
      { href: '#credits', title: 'Startup credits', description: 'Up to a year of free usage.' },
      { href: '#templates', title: 'Templates', description: 'Production-ready starter apps.' },
    ],
  },
  {
    value: 'enterprise',
    label: 'Enterprise',
    hint: 'Scale with compliance built in.',
    links: [
      { href: '#sso', title: 'Single sign-on', description: 'SAML and SCIM provisioning.' },
      { href: '#sla', title: 'Uptime SLA', description: '99.99% with dedicated support.' },
    ],
  },
  {
    value: 'agencies',
    label: 'Agencies',
    hint: 'Run every client from one place.',
    links: [
      { href: '#teams', title: 'Client teams', description: 'Separate billing per client.' },
      { href: '#handoff', title: 'Handoff', description: 'Transfer projects in one click.' },
    ],
  },
]
</script>

<template>
  <NavigationMenu.Root class="navigation-menu">
    <NavigationMenu.List class="navigation-menu-list">
      <NavigationMenu.Item>
        <NavigationMenu.Trigger class="navigation-menu-trigger">
          Solutions
          <NavigationMenu.Icon class="navigation-menu-icon">
            <PhCaretDown :size="12" weight="bold" />
          </NavigationMenu.Icon>
        </NavigationMenu.Trigger>
        <NavigationMenu.Content class="navigation-menu-content">
          <NavigationMenu.Root orientation="vertical" default-value="startups">
            <div class="navigation-menu-inline">
              <NavigationMenu.List class="navigation-menu-inline-list">
                <NavigationMenu.Item
                  v-for="audience in audiences"
                  :key="audience.value"
                  :value="audience.value"
                >
                  <NavigationMenu.Trigger class="navigation-menu-inline-trigger">
                    <span class="navigation-menu-link-title">{{ audience.label }}</span>
                    <span class="navigation-menu-link-description">{{ audience.hint }}</span>
                  </NavigationMenu.Trigger>
                  <NavigationMenu.Content class="navigation-menu-inline-content">
                    <NavigationMenu.Link
                      v-for="link in audience.links"
                      :key="link.href"
                      :href="link.href"
                      class="navigation-menu-link"
                      close-on-click
                    >
                      <span class="navigation-menu-link-text">
                        <span class="navigation-menu-link-title">{{ link.title }}</span>
                        <span class="navigation-menu-link-description">
                          {{ link.description }}
                        </span>
                      </span>
                    </NavigationMenu.Link>
                  </NavigationMenu.Content>
                </NavigationMenu.Item>
              </NavigationMenu.List>
              <NavigationMenu.Viewport class="navigation-menu-inline-viewport" />
            </div>
          </NavigationMenu.Root>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
      <NavigationMenu.Item>
        <NavigationMenu.Link href="#customers" class="navigation-menu-trigger">
          Customers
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
