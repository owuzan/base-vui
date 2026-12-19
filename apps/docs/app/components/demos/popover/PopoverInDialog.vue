<script setup lang="ts">
import { Dialog, Popover, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck, PhSlidersHorizontal } from '@phosphor-icons/vue'
import { ref } from 'vue'

const expiries = { never: 'Never', '1d': 'In 1 day', '7d': 'In 7 days', '30d': 'In 30 days' }
const expiry = ref<keyof typeof expiries>('7d')

const people = [
  { name: 'Ada Lovelace', email: 'ada@acme.dev', role: 'Owner' },
  { name: 'Grace Hopper', email: 'grace@acme.dev', role: 'Editor' },
]
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Share project</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Share project</Dialog.Title>
          <Dialog.Description class="dialog-description">
            People with access and the public link.
          </Dialog.Description>
        </div>
        <div class="dialog-body">
          <ul class="popover-access-list">
            <li v-for="person in people" :key="person.email" class="popover-access">
              <span class="popover-access-text">
                {{ person.name }}
                <span class="popover-access-meta">{{ person.email }}</span>
              </span>
              <span class="popover-access-meta">{{ person.role }}</span>
            </li>
            <li class="popover-access">
              <span class="popover-access-text">
                Public link
                <span class="popover-access-meta" data-testid="link-expiry">
                  Expires: {{ expiries[expiry] }}
                </span>
              </span>
              <Popover.Root>
                <Popover.Trigger
                  class="button popover-trigger"
                  data-variant="ghost"
                  data-shape="square"
                  data-size="sm"
                  aria-label="Link settings"
                >
                  <PhSlidersHorizontal :size="16" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner class="positioner" side="bottom" align="end" :side-offset="8">
                    <Popover.Popup class="popup popover-popup">
                      <Popover.Title class="popover-title">Link settings</Popover.Title>
                      <Popover.Description class="popover-description">
                        Expired links stop working for everyone.
                      </Popover.Description>
                      <div class="popover-form">
                        <Select.Root v-model="expiry" :items="expiries">
                          <Select.Label class="field-label">Link expires</Select.Label>
                          <Select.Trigger class="button popover-select-trigger">
                            <Select.Value />
                            <PhCaretUpDown :size="16" />
                          </Select.Trigger>
                          <Select.Portal>
                            <Select.Positioner class="positioner">
                              <Select.Popup class="popup popover-select-popup">
                                <Select.List>
                                  <Select.Item
                                    v-for="(label, value) in expiries"
                                    :key="value"
                                    :value
                                    class="popup-item"
                                  >
                                    <Select.ItemText>{{ label }}</Select.ItemText>
                                    <Select.ItemIndicator class="popup-item-indicator">
                                      <PhCheck :size="16" />
                                    </Select.ItemIndicator>
                                  </Select.Item>
                                </Select.List>
                              </Select.Popup>
                            </Select.Positioner>
                          </Select.Portal>
                        </Select.Root>
                      </div>
                      <div class="popover-footer">
                        <Popover.Close class="button" data-size="sm">Done</Popover.Close>
                      </div>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </li>
          </ul>
        </div>
        <div class="dialog-footer">
          <Dialog.Close class="button">Close</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
