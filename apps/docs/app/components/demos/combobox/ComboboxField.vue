<script setup lang="ts">
import { Combobox, Field, Form } from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const regions = [
  { value: 'fra1', label: 'Frankfurt' },
  { value: 'iad1', label: 'Washington, D.C.' },
  { value: 'lhr1', label: 'London' },
  { value: 'sfo1', label: 'San Francisco' },
  { value: 'sin1', label: 'Singapore' },
]
type Region = (typeof regions)[number]

const submitted = ref('')
</script>

<template>
  <Form class="demo-form" @form-submit="(values) => (submitted = (values.region as Region).value)">
    <Field.Root name="region" class="field combobox-field">
      <Combobox.Root :items="regions" required>
        <Field.Label class="field-label">Deploy region</Field.Label>
        <Combobox.InputGroup class="input-group">
          <Combobox.Input class="input-group-control" placeholder="Search regions" />
          <Combobox.Trigger class="input-group-action" aria-label="Show regions">
            <PhCaretUpDown :size="16" />
          </Combobox.Trigger>
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner class="positioner" :side-offset="4">
            <Combobox.Popup class="popup combobox-popup">
              <Combobox.Empty class="combobox-empty">No regions found.</Combobox.Empty>
              <Combobox.List v-slot="{ item }" class="combobox-list">
                <Combobox.Item :value="item" class="popup-item">
                  {{ item.label }}
                  <Combobox.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <Field.Description class="field-description">
        Pick the region closest to your users.
      </Field.Description>
      <Field.Error class="field-error" match="valueMissing"
        >Choose a region to deploy to.</Field.Error
      >
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Deploy</button>
    <p v-if="submitted" class="demo-readout">
      Submitted: <output data-testid="region">{{ submitted }}</output>
    </p>
  </Form>
</template>
