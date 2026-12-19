<script setup lang="ts">
import { useRoute } from '#imports'
import { Drawer } from 'base-vui-core'
import { PhArrowUpRight, PhGithubLogo, PhList, PhPackage, PhX } from '@phosphor-icons/vue'
import { ref, watch } from 'vue'
import { site } from '~/site'

const open = ref(false)
const route = useRoute()
watch(
  () => route.path,
  () => (open.value = false),
)
</script>

<template>
  <Drawer.Root v-model:open="open" swipe-direction="left">
    <Drawer.Trigger
      class="button mobile-nav-trigger"
      data-variant="ghost"
      data-shape="square"
      aria-label="Open navigation"
    >
      <PhList :size="18" />
    </Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop class="drawer-backdrop" />
      <Drawer.Viewport>
        <Drawer.Popup class="drawer-popup-left">
          <div class="mobile-nav-header">
            <Wordmark />
            <Drawer.Title class="sr-only">Navigation</Drawer.Title>
            <Drawer.Close
              class="button"
              data-variant="ghost"
              data-shape="square"
              aria-label="Close navigation"
            >
              <PhX :size="18" />
            </Drawer.Close>
          </div>
          <Drawer.Content class="mobile-nav-body">
            <SiteNav />
            <ul class="mobile-nav-external">
              <li>
                <a :href="site.github" target="_blank" rel="noopener noreferrer">
                  <PhGithubLogo :size="16" />
                  GitHub
                  <PhArrowUpRight :size="12" class="mobile-nav-external-icon" />
                </a>
              </li>
              <li>
                <a :href="site.npm" target="_blank" rel="noopener noreferrer">
                  <PhPackage :size="16" />
                  npm
                  <PhArrowUpRight :size="12" class="mobile-nav-external-icon" />
                </a>
              </li>
            </ul>
          </Drawer.Content>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
</template>
