<script setup lang="ts">
import { Field, Form, Select } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

type ProjectValues = {
  name: string
  region: string
  seats: string
}

const regions = { 'us-east': 'US East', 'eu-west': 'EU West', 'ap-south': 'Asia Pacific' }
const payload = ref('')

function submit(values: ProjectValues) {
  const body = {
    project_name: values.name.trim(),
    region_id: values.region,
    seat_count: Number(values.seats),
  }
  payload.value = JSON.stringify(body, null, 2)
}
</script>

<template>
  <div class="form-split">
    <Form class="demo-form form-stack" :on-form-submit="submit">
      <Field.Root name="name" class="field">
        <Field.Label class="field-label">Project name</Field.Label>
        <Field.Control required default-value="Storefront" autocomplete="off" class="input" />
        <Field.Error class="field-error" />
      </Field.Root>
      <Field.Root name="region" class="field">
        <Field.Label :native-label="false" as="div" class="field-label">Region</Field.Label>
        <Select.Root :items="regions" default-value="eu-west">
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
      <Field.Root name="seats" class="field">
        <Field.Label class="field-label">Seats</Field.Label>
        <Field.Control type="number" required min="1" max="50" default-value="5" class="input" />
        <Field.Error class="field-error" match="rangeOverflow"
          >Plans go up to 50 seats.</Field.Error
        >
        <Field.Error class="field-error" match="rangeUnderflow">Add at least one seat.</Field.Error>
        <Field.Error class="field-error" match="valueMissing">Enter a number of seats.</Field.Error>
      </Field.Root>
      <button type="submit" class="button" data-variant="primary">Create project</button>
    </Form>
    <pre class="form-payload" aria-label="Request body"><code data-testid="payload">{{
      payload || 'Submit the form to see the request body.'
    }}</code></pre>
  </div>
</template>
