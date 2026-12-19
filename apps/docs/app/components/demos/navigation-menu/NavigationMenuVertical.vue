<script setup lang="ts">
import { NavigationMenu, type NavigationMenuChangeEventDetails } from 'base-vui-core'
import { PhCaretRight } from '@phosphor-icons/vue'
import { ref } from 'vue'

const sections = [
  {
    value: 'account',
    label: 'Account',
    links: [
      { href: '#profile', title: 'Profile', description: 'Your name, avatar and email.' },
      { href: '#billing', title: 'Billing', description: 'Invoices and payment methods.' },
    ],
  },
  {
    value: 'workspace',
    label: 'Workspace',
    links: [
      { href: '#members', title: 'Members', description: 'Invite people and manage roles.' },
      { href: '#api-keys', title: 'API keys', description: 'Create and revoke access tokens.' },
    ],
  },
]

const open = ref<string | null>(null)
const reason = ref('none')

function onValueChange(_value: unknown, details: NavigationMenuChangeEventDetails) {
  reason.value = details.reason
}
</script>

<template>
  <p class="demo-readout">
    Open item: <output data-testid="open-item">{{ open ?? 'none' }}</output>, reason:
    <output data-testid="reason">{{ reason }}</output>
  </p>
  <NavigationMenu.Root
    v-model="open"
    orientation="vertical"
    class="navigation-menu"
    @value-change="onValueChange"
  >
    <NavigationMenu.List class="navigation-menu-list" data-orientation="vertical">
      <NavigationMenu.Item v-for="section in sections" :key="section.value" :value="section.value">
        <NavigationMenu.Trigger class="navigation-menu-trigger">
          {{ section.label }}
          <NavigationMenu.Icon class="navigation-menu-submenu-icon">
            <PhCaretRight :size="12" weight="bold" />
          </NavigationMenu.Icon>
        </NavigationMenu.Trigger>
        <NavigationMenu.Content class="navigation-menu-content">
          <ul class="navigation-menu-links" data-columns="1">
            <li v-for="link in section.links" :key="link.href">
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
      <NavigationMenu.Item>
        <NavigationMenu.Link href="#support" class="navigation-menu-trigger">
          Support
        </NavigationMenu.Link>
      </NavigationMenu.Item>
    </NavigationMenu.List>

    <NavigationMenu.Portal>
      <NavigationMenu.Positioner
        class="navigation-menu-positioner"
        side="right"
        align="start"
        :side-offset="10"
        :align-offset="-4"
      >
        <NavigationMenu.Popup class="navigation-menu-popup">
          <NavigationMenu.Viewport class="navigation-menu-viewport" />
        </NavigationMenu.Popup>
      </NavigationMenu.Positioner>
    </NavigationMenu.Portal>
  </NavigationMenu.Root>
</template>
