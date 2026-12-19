<script setup lang="ts">
import { Dialog, NavigationMenu } from 'base-vui-core'
import { PhCaretDown } from '@phosphor-icons/vue'

const sections = [
  {
    label: 'Guides',
    links: [
      { href: '#getting-started', title: 'Getting started', description: 'Set up your account.' },
      { href: '#billing-faq', title: 'Billing', description: 'Plans, invoices and refunds.' },
    ],
  },
  {
    label: 'Troubleshooting',
    links: [
      { href: '#status', title: 'System status', description: 'Live incidents and uptime.' },
      { href: '#contact', title: 'Contact support', description: 'Open a ticket with our team.' },
    ],
  },
]
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Open help center</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup" data-size="lg">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Help center</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Browse the guides or reach out to support.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <NavigationMenu.Root class="navigation-menu" aria-label="Help topics">
            <NavigationMenu.List class="navigation-menu-list">
              <NavigationMenu.Item v-for="section in sections" :key="section.label">
                <NavigationMenu.Trigger class="navigation-menu-trigger">
                  {{ section.label }}
                  <NavigationMenu.Icon class="navigation-menu-icon">
                    <PhCaretDown :size="12" weight="bold" />
                  </NavigationMenu.Icon>
                </NavigationMenu.Trigger>
                <NavigationMenu.Content class="navigation-menu-content">
                  <ul class="navigation-menu-links" data-columns="1">
                    <li v-for="link in section.links" :key="link.href">
                      <NavigationMenu.Link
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
                    </li>
                  </ul>
                </NavigationMenu.Content>
              </NavigationMenu.Item>
            </NavigationMenu.List>

            <NavigationMenu.Portal>
              <NavigationMenu.Positioner
                class="navigation-menu-positioner"
                :side-offset="8"
                :collision-padding="16"
              >
                <NavigationMenu.Popup class="navigation-menu-popup">
                  <NavigationMenu.Viewport class="navigation-menu-viewport" />
                </NavigationMenu.Popup>
              </NavigationMenu.Positioner>
            </NavigationMenu.Portal>
          </NavigationMenu.Root>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Close</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
