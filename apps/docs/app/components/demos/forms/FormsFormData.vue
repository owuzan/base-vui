<script setup lang="ts">
import { Checkbox, Field, Form, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const plans = { hobby: 'Hobby', pro: 'Pro', team: 'Team' }
const body = ref('')

function submit(event: Event) {
  event.preventDefault()
  const data = new FormData(event.currentTarget as HTMLFormElement)
  body.value = Array.from(data, ([key, value]) => `${key}=${value}`).join('&')
}
</script>

<template>
  <Form class="demo-form forms-signup" @submit="submit">
    <Field.Root name="email" class="field">
      <Field.Label class="field-label">Work email</Field.Label>
      <Field.Control type="email" required placeholder="ada@acme.dev" class="input" />
      <Field.Error class="field-error" match="valueMissing">Enter your email.</Field.Error>
      <Field.Error class="field-error" match="typeMismatch">
        This does not look like an email address.
      </Field.Error>
    </Field.Root>
    <Field.Root name="plan" class="field">
      <Field.Label :native-label="false" as="div" class="field-label">Plan</Field.Label>
      <Select.Root :items="plans" default-value="pro">
        <Select.Trigger class="select-trigger">
          <Select.Value class="select-value" />
          <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner class="positioner">
            <Select.Popup class="popup select-popup">
              <Select.List class="select-list">
                <Select.Item v-for="(label, value) in plans" :key="value" :value class="popup-item">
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
    <Field.Root name="updates" class="checkbox-field">
      <Checkbox.Root default-checked class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <Field.Label class="checkbox-field-label">Send me product updates</Field.Label>
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Start trial</button>
    <p v-if="body" class="demo-readout">
      Request body: <output data-testid="forms-body">{{ body }}</output>
    </p>
  </Form>
</template>
