<script setup lang="ts">
import { Popover, ScrollArea } from 'base-vui-core'
import { PhBell } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'

const notifications = ref([
  {
    id: 1,
    title: 'Deployment ready',
    body: 'acme-storefront is live on production.',
    time: '2m',
    unread: true,
  },
  {
    id: 2,
    title: 'New comment',
    body: 'Lena replied to your review on #482.',
    time: '18m',
    unread: true,
  },
  {
    id: 3,
    title: 'Build failed',
    body: 'docs-site failed on the preview branch.',
    time: '1h',
    unread: true,
  },
  {
    id: 4,
    title: 'Usage report',
    body: 'Your November usage summary is ready.',
    time: '3h',
    unread: false,
  },
  {
    id: 5,
    title: 'Domain verified',
    body: 'acme.dev now points at your project.',
    time: '1d',
    unread: false,
  },
])

const unreadCount = computed(() => notifications.value.filter((item) => item.unread).length)

function markAllRead() {
  for (const item of notifications.value) item.unread = false
}
</script>

<template>
  <Popover.Root>
    <Popover.Trigger
      class="button popover-trigger popover-bell"
      data-shape="square"
      :aria-label="unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'"
    >
      <PhBell :size="18" />
      <span v-if="unreadCount" class="popover-bell-dot" />
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner class="positioner" :side-offset="10">
        <Popover.Popup class="popup popover-popup popover-notifications">
          <Popover.Arrow class="popup-arrow" />
          <div class="popover-header">
            <div>
              <Popover.Title class="popover-title">Notifications</Popover.Title>
              <Popover.Description class="popover-description">
                {{ unreadCount ? `${unreadCount} unread` : "You're all caught up." }}
              </Popover.Description>
            </div>
            <button
              type="button"
              class="popover-link-button"
              :disabled="!unreadCount"
              @click="markAllRead"
            >
              Mark all as read
            </button>
          </div>
          <ScrollArea.Root class="scroll-area">
            <ScrollArea.Viewport
              class="scroll-area-viewport popover-notification-viewport"
              aria-label="Recent notifications"
            >
              <ScrollArea.Content>
                <ul class="popover-notification-list">
                  <li
                    v-for="item in notifications"
                    :key="item.id"
                    class="popover-notification"
                    :data-unread="item.unread || undefined"
                  >
                    <span class="popover-notification-dot" />
                    <span class="popover-notification-title">{{ item.title }}</span>
                    <span class="popover-notification-time">{{ item.time }}</span>
                    <span class="popover-notification-body">{{ item.body }}</span>
                  </li>
                </ul>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
