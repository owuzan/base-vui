<script setup lang="ts">
import { Popover, ScrollArea } from 'base-vui-core'
import { PhBell } from '@phosphor-icons/vue'

const notifications = [
  { title: 'Deployment ready', body: 'checkout is live on production.', when: '2m' },
  { title: 'Build failed', body: 'docs failed on step “Install dependencies”.', when: '18m' },
  { title: 'New comment', body: 'Jonas replied on “Retry webhooks with backoff”.', when: '1h' },
  { title: 'Usage alert', body: 'images used 80% of its bandwidth this month.', when: '3h' },
  { title: 'Domain verified', body: 'acme.dev now points to the production branch.', when: '5h' },
  { title: 'Invitation accepted', body: 'Ana joined the Payments team.', when: '1d' },
  { title: 'Certificate renewed', body: 'TLS for api.acme.dev renews in 90 days.', when: '2d' },
  { title: 'Rollback complete', body: 'search is back on version 3.8.1.', when: '3d' },
]
</script>

<template>
  <Popover.Root>
    <Popover.Trigger class="button" aria-label="Notifications">
      <PhBell :size="16" />
      Notifications
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner class="positioner" :side-offset="8">
        <Popover.Popup class="popup scroll-area-popover">
          <Popover.Title class="scroll-area-popover-title">Notifications</Popover.Title>
          <ScrollArea.Root class="scroll-area">
            <ScrollArea.Viewport
              class="scroll-area-viewport scroll-area-popover-viewport"
              aria-label="Notification list"
            >
              <ScrollArea.Content>
                <ul class="scroll-area-notifications">
                  <li v-for="item in notifications" :key="item.title">
                    <p class="scroll-area-notification-title">
                      {{ item.title }}
                      <time>{{ item.when }}</time>
                    </p>
                    <p>{{ item.body }}</p>
                  </li>
                </ul>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
