<script setup lang="ts">
import { Meter, Popover } from 'base-vui-core'
import { PhCloud, PhKeyboard, PhUser } from '@phosphor-icons/vue'

type Panel = 'account' | 'storage' | 'shortcuts'

const shortcuts = [
  { action: 'Search', keys: ['⌘', 'K'] },
  { action: 'New project', keys: ['⌘', 'N'] },
  { action: 'Deploy', keys: ['⌘', '⇧', 'D'] },
  { action: 'Toggle theme', keys: ['⌘', 'J'] },
]
</script>

<template>
  <Popover.Root v-slot="{ payload }">
    <div class="popover-toolbar">
      <Popover.Trigger
        :payload="'account' satisfies Panel"
        class="button popover-trigger"
        data-variant="ghost"
      >
        <PhUser :size="16" />
        Account
      </Popover.Trigger>
      <Popover.Trigger
        :payload="'storage' satisfies Panel"
        class="button popover-trigger"
        data-variant="ghost"
      >
        <PhCloud :size="16" />
        Storage
      </Popover.Trigger>
      <Popover.Trigger
        :payload="'shortcuts' satisfies Panel"
        class="button popover-trigger"
        data-variant="ghost"
      >
        <PhKeyboard :size="16" />
        Shortcuts
      </Popover.Trigger>
    </div>
    <Popover.Portal>
      <Popover.Positioner class="positioner popover-animated-positioner" :side-offset="10">
        <Popover.Popup class="popup popover-popup popover-animated-popup">
          <Popover.Arrow class="popup-arrow popover-animated-arrow" />
          <Popover.Viewport class="popover-viewport">
            <div v-if="payload === 'account'" class="popover-panel">
              <div class="popover-profile">
                <span class="popover-avatar" data-size="lg" aria-hidden="true">AL</span>
                <div>
                  <Popover.Title class="popover-title">Ada Lovelace</Popover.Title>
                  <Popover.Description class="popover-description">
                    ada@acme.dev
                  </Popover.Description>
                </div>
              </div>
              <div class="popover-footer">
                <button type="button" class="button" data-size="sm">Profile</button>
                <button type="button" class="button" data-size="sm">Sign out</button>
              </div>
            </div>
            <div v-else-if="payload === 'storage'" class="popover-panel">
              <Popover.Title class="popover-title">Storage</Popover.Title>
              <Popover.Description class="popover-description">
                36 GB of 50 GB used. Build caches take up 21 GB.
              </Popover.Description>
              <Meter.Root :value="72" aria-label="Storage used">
                <Meter.Track class="popover-meter">
                  <Meter.Indicator class="popover-meter-fill" />
                </Meter.Track>
              </Meter.Root>
            </div>
            <div v-else class="popover-panel">
              <Popover.Title class="popover-title">Keyboard shortcuts</Popover.Title>
              <dl class="popover-shortcuts">
                <template v-for="shortcut in shortcuts" :key="shortcut.action">
                  <dt>{{ shortcut.action }}</dt>
                  <dd>
                    <kbd v-for="key in shortcut.keys" :key="key" class="kbd">{{ key }}</kbd>
                  </dd>
                </template>
              </dl>
            </div>
          </Popover.Viewport>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
</template>
