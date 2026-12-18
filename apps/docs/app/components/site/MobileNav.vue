<script setup lang="ts">
import { useRoute } from '#imports'
import { Drawer } from '@owuzan/vue-base'
import { PhList, PhX } from '@phosphor-icons/vue'
import { ref, watch } from 'vue'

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
          </Drawer.Content>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
</template>
