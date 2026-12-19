<script setup lang="ts">
import { NavigationMenu } from 'base-vui-core'
import { PhCaretDown, PhCaretRight } from '@phosphor-icons/vue'

const guides = [
  {
    href: '#quick-start',
    title: 'Quick start',
    description: 'Ship your first project in minutes.',
  },
  { href: '#deployments', title: 'Deployments', description: 'Preview, promote and roll back.' },
  { href: '#domains', title: 'Domains', description: 'Connect a domain and issue certificates.' },
]

const frameworks = [
  { href: '#nuxt', title: 'Nuxt', description: 'Server rendering and static generation.' },
  { href: '#vite', title: 'Vite', description: 'Single-page apps with a fast dev server.' },
  { href: '#astro', title: 'Astro', description: 'Content sites with islands of Vue.' },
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
            <li v-for="link in guides" :key="link.href">
              <NavigationMenu.Link :href="link.href" class="navigation-menu-link" close-on-click>
                <span class="navigation-menu-link-text">
                  <span class="navigation-menu-link-title">{{ link.title }}</span>
                  <span class="navigation-menu-link-description">{{ link.description }}</span>
                </span>
              </NavigationMenu.Link>
            </li>
            <li>
              <NavigationMenu.Root orientation="vertical">
                <NavigationMenu.List class="navigation-menu-list">
                  <NavigationMenu.Item>
                    <NavigationMenu.Trigger class="navigation-menu-link">
                      <span class="navigation-menu-link-text">
                        <span class="navigation-menu-link-title">Frameworks</span>
                        <span class="navigation-menu-link-description">
                          Setup guides for the tools you build with.
                        </span>
                      </span>
                      <NavigationMenu.Icon class="navigation-menu-submenu-icon">
                        <PhCaretRight :size="12" weight="bold" />
                      </NavigationMenu.Icon>
                    </NavigationMenu.Trigger>
                    <NavigationMenu.Content class="navigation-menu-content">
                      <ul class="navigation-menu-links" data-columns="1">
                        <li v-for="link in frameworks" :key="link.href">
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
                    side="right"
                    align="end"
                    :side-offset="14"
                    :align-offset="-6"
                  >
                    <NavigationMenu.Popup class="navigation-menu-popup">
                      <NavigationMenu.Viewport class="navigation-menu-viewport" />
                    </NavigationMenu.Popup>
                  </NavigationMenu.Positioner>
                </NavigationMenu.Portal>
              </NavigationMenu.Root>
            </li>
          </ul>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
      <NavigationMenu.Item>
        <NavigationMenu.Link href="#changelog" class="navigation-menu-trigger">
          Changelog
        </NavigationMenu.Link>
      </NavigationMenu.Item>
    </NavigationMenu.List>

    <NavigationMenu.Portal>
      <NavigationMenu.Positioner
        class="navigation-menu-positioner"
        :side-offset="10"
        :collision-padding="{ top: 5, bottom: 5, left: 20, right: 20 }"
      >
        <NavigationMenu.Popup class="navigation-menu-popup">
          <NavigationMenu.Viewport class="navigation-menu-viewport" />
        </NavigationMenu.Popup>
      </NavigationMenu.Positioner>
    </NavigationMenu.Portal>
  </NavigationMenu.Root>
</template>
