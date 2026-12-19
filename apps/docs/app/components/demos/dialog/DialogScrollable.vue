<script setup lang="ts">
import { Dialog, ScrollArea } from 'base-vui-core'

const releases = [
  {
    version: '2.4.0',
    date: 'December 12',
    notes: [
      'Preview deployments now comment on pull requests with a link and a build summary.',
      'Environment variables can be scoped to a single branch.',
      'The deploy log streams in real time and keeps its scroll position.',
    ],
  },
  {
    version: '2.3.0',
    date: 'November 28',
    notes: [
      'Custom domains verify automatically when the DNS records are already in place.',
      'Build caches are shared between branches of the same project.',
      'Rollbacks keep the environment variables of the deployment you return to.',
    ],
  },
  {
    version: '2.2.0',
    date: 'November 7',
    notes: [
      'Team roles: viewers can read logs without being able to deploy.',
      'Webhooks retry with backoff for up to an hour.',
      'The CLI prints a QR code for the preview URL.',
    ],
  },
  {
    version: '2.1.0',
    date: 'October 15',
    notes: [
      'Monorepo support: pick the root directory of each project.',
      'Deploy hooks can target a specific branch.',
      'Faster cold starts for server functions.',
    ],
  },
]
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">What's new</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Viewport class="dialog-viewport">
        <Dialog.Popup class="dialog-scroll-popup">
          <div class="dialog-header">
            <Dialog.Title class="dialog-title">What's new</Dialog.Title>
            <Dialog.Description class="dialog-description">
              Changes shipped in the last three months.
            </Dialog.Description>
          </div>
          <ScrollArea.Root class="scroll-area dialog-scroll-area">
            <ScrollArea.Viewport
              class="scroll-area-viewport dialog-scroll-viewport"
              aria-label="Release notes"
            >
              <ScrollArea.Content class="dialog-scroll-content">
                <section v-for="release in releases" :key="release.version">
                  <h3 class="dialog-release-title">
                    {{ release.version }}
                    <span class="dialog-release-date">{{ release.date }}</span>
                  </h3>
                  <ul class="dialog-release-notes">
                    <li v-for="note in release.notes" :key="note">{{ note }}</li>
                  </ul>
                </section>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" class="scrollbar">
              <ScrollArea.Thumb class="scrollbar-thumb" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>
          <div class="dialog-footer">
            <Dialog.Close class="button" data-variant="primary">Got it</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Viewport>
    </Dialog.Portal>
  </Dialog.Root>
</template>
