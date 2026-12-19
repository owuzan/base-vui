<script setup lang="ts">
import { Dialog, Field, Select, Tabs } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const regions = { fra: 'Frankfurt', iad: 'Washington, D.C.', sin: 'Singapore' }
const region = ref('fra')
const members = [
  { name: 'Ada Lovelace', role: 'Owner' },
  { name: 'Alan Turing', role: 'Editor' },
  { name: 'Grace Hopper', role: 'Viewer' },
]
</script>

<template>
  <Dialog.Root>
    <Dialog.Trigger class="button">Project settings</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop class="dialog-backdrop" />
      <Dialog.Popup class="dialog-popup">
        <div class="dialog-header">
          <Dialog.Title class="dialog-title">Project settings</Dialog.Title>
          <Dialog.Description class="dialog-description">
            Changes apply to the next deployment.
          </Dialog.Description>
        </div>
        <Tabs.Root default-value="general" class="dialog-body">
          <Tabs.List class="tabs-list" data-variant="segmented" aria-label="Settings sections">
            <Tabs.Tab value="general" class="tab tabs-grow">General</Tabs.Tab>
            <Tabs.Tab value="members" class="tab tabs-grow">Members</Tabs.Tab>
            <Tabs.Indicator class="tabs-indicator" />
          </Tabs.List>
          <Tabs.Panel value="general" class="tabs-panel tabs-form">
            <Field.Root class="field">
              <Field.Label class="field-label">Project name</Field.Label>
              <Field.Control class="input" default-value="marketing-site" />
            </Field.Root>
            <Field.Root class="field">
              <Field.Label :native-label="false" as="div" class="field-label">Region</Field.Label>
              <Select.Root v-model="region" :items="regions">
                <Select.Trigger class="select-trigger">
                  <Select.Value class="select-value" />
                  <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner class="positioner">
                    <Select.Popup class="popup select-popup">
                      <Select.List class="select-list">
                        <Select.Item
                          v-for="(label, value) in regions"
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
            </Field.Root>
          </Tabs.Panel>
          <Tabs.Panel value="members" class="tabs-panel">
            <ul class="tabs-rows">
              <li v-for="member in members" :key="member.name" class="tabs-row">
                <span>{{ member.name }}</span>
                <span class="tabs-muted">{{ member.role }}</span>
              </li>
            </ul>
          </Tabs.Panel>
        </Tabs.Root>
        <div class="dialog-footer">
          <Dialog.Close class="button">Cancel</Dialog.Close>
          <Dialog.Close class="button" data-variant="primary">Save</Dialog.Close>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
</template>
