<script setup lang="ts">
import { Checkbox, Field, Fieldset, Select, Switch } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const days = { monday: 'Monday', wednesday: 'Wednesday', friday: 'Friday' }
const paused = ref(false)
const deployAlerts = ref(true)
const digest = ref(true)
const day = ref<keyof typeof days>('monday')
</script>

<template>
  <div class="fieldset-settings">
    <div class="fieldset-switch-row">
      <span id="pause-notifications-label" class="field-label">Pause notifications</span>
      <Switch.Root
        v-model:checked="paused"
        class="switch"
        aria-labelledby="pause-notifications-label"
      >
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </div>

    <Fieldset.Root :disabled="paused" class="fieldset-root">
      <Fieldset.Legend class="fieldset-legend">Email notifications</Fieldset.Legend>
      <Field.Root class="fieldset-check">
        <Checkbox.Root v-model:checked="deployAlerts" class="checkbox">
          <Checkbox.Indicator class="checkbox-indicator">
            <PhCheck :size="12" weight="bold" />
          </Checkbox.Indicator>
        </Checkbox.Root>
        <Field.Label class="fieldset-check-label">Failed deployments</Field.Label>
      </Field.Root>
      <Field.Root class="fieldset-check">
        <Checkbox.Root v-model:checked="digest" class="checkbox">
          <Checkbox.Indicator class="checkbox-indicator">
            <PhCheck :size="12" weight="bold" />
          </Checkbox.Indicator>
        </Checkbox.Root>
        <Field.Label class="fieldset-check-label">Weekly usage digest</Field.Label>
      </Field.Root>

      <Fieldset.Root :disabled="!digest" class="fieldset-root fieldset-nested">
        <Fieldset.Legend v-slot="{ disabled }" class="fieldset-legend fieldset-nested-legend">
          Digest delivery
          <span class="badge fieldset-badge">{{ disabled ? 'Off' : 'On' }}</span>
        </Fieldset.Legend>
        <Field.Root class="field">
          <Field.Label :native-label="false" as="div" class="field-label">Send on</Field.Label>
          <Select.Root v-model="day" :items="days">
            <Select.Trigger class="select-trigger">
              <Select.Value class="select-value" />
              <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner class="positioner">
                <Select.Popup class="popup select-popup">
                  <Select.List class="select-list">
                    <Select.Item
                      v-for="(label, value) in days"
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
      </Fieldset.Root>
    </Fieldset.Root>
  </div>
</template>
