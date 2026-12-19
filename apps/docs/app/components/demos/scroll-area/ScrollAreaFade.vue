<script setup lang="ts">
import { ScrollArea } from 'base-vui-core'

const activity = [
  { who: 'Maya', what: 'deployed checkout to production', when: '2 min ago' },
  { who: 'Jonas', what: 'opened a pull request on billing', when: '9 min ago' },
  { who: 'Priya', what: 'rotated the API keys for webhooks', when: '24 min ago' },
  { who: 'Leo', what: 'added Ana to the Payments team', when: '1 hour ago' },
  { who: 'Maya', what: 'rolled back search to 3.8.1', when: '2 hours ago' },
  { who: 'Ana', what: 'changed the build command of docs', when: '3 hours ago' },
  { who: 'Jonas', what: 'merged the pull request on auth', when: '5 hours ago' },
  { who: 'Priya', what: 'created the staging environment', when: 'Yesterday' },
  { who: 'Leo', what: 'connected the domain acme.dev', when: 'Yesterday' },
  { who: 'Ana', what: 'invited two guests to the project', when: '2 days ago' },
]
</script>

<template>
  <ScrollArea.Root class="scroll-area scroll-area-card">
    <ScrollArea.Viewport class="scroll-area-viewport scroll-area-fade" aria-label="Activity">
      <ScrollArea.Content>
        <ul class="scroll-area-activity">
          <li v-for="(entry, index) in activity" :key="index">
            <p>
              <strong>{{ entry.who }}</strong> {{ entry.what }}
            </p>
            <time>{{ entry.when }}</time>
          </li>
        </ul>
      </ScrollArea.Content>
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar class="scrollbar">
      <ScrollArea.Thumb class="scrollbar-thumb" />
    </ScrollArea.Scrollbar>
  </ScrollArea.Root>
</template>
