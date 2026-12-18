<script setup lang="ts">
import { Field, Form, Select } from '@owuzan/vue-base'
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
          <Select.Positioner class="select-positioner">
            <Select.Popup class="select-popup">
              <Select.List class="select-list">
                <Select.Item
                  v-for="(label, value) in plans"
                  :key="value"
                  :value
                  class="select-item"
                >
                  <Select.ItemText>{{ label }}</Select.ItemText>
                  <Select.ItemIndicator class="select-item-indicator">
                    <PhCheck :size="16" />
                  </Select.ItemIndicator>
                </Select.Item>
              </Select.List>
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
