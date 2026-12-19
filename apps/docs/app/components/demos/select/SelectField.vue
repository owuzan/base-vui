<script setup lang="ts">
import { Field, Form, ScrollArea, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const plans = { hobby: 'Hobby', pro: 'Pro', team: 'Team' }
const submitted = ref('')
</script>

<template>
  <Form class="demo-form" @form-submit="(values) => (submitted = String(values.plan))">
    <Field.Root name="plan" class="field">
      <Field.Label :native-label="false" as="div" class="field-label">Plan</Field.Label>
      <Select.Root :items="plans" required>
        <Select.Trigger class="select-trigger">
          <Select.Value class="select-value" placeholder="Select a plan" />
          <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner class="positioner">
            <Select.Popup class="popup select-popup">
              <ScrollArea.Root class="popup-scroll">
                <Select.List as-child>
                  <ScrollArea.Viewport class="popup-viewport">
                    <Select.Item
                      v-for="(label, value) in plans"
                      :key="value"
                      :value
                      class="popup-item"
                    >
                      <Select.ItemText>{{ label }}</Select.ItemText>
                      <Select.ItemIndicator class="popup-item-indicator">
                        <PhCheck :size="16" />
                      </Select.ItemIndicator>
                    </Select.Item>
                  </ScrollArea.Viewport>
                </Select.List>
                <ScrollArea.Scrollbar class="scrollbar">
                  <ScrollArea.Thumb class="scrollbar-thumb" />
                </ScrollArea.Scrollbar>
              </ScrollArea.Root>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      <Field.Description class="field-description"
        >You can change plans at any time.</Field.Description
      >
      <Field.Error class="field-error" match="valueMissing">Choose a plan to continue.</Field.Error>
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Continue</button>
    <p v-if="submitted" class="demo-readout">
      Submitted: <output>{{ submitted }}</output>
    </p>
  </Form>
</template>
