<script setup lang="ts">
import { Field, Fieldset, Form, Radio, RadioGroup } from 'base-vui'
import { ref } from 'vue'

const regions = [
  { value: 'fra', label: 'Frankfurt', description: 'eu-central · lowest latency in Europe' },
  { value: 'iad', label: 'Washington, D.C.', description: 'us-east · closest to most APIs' },
  { value: 'sin', label: 'Singapore', description: 'ap-southeast · at capacity', disabled: true },
]
const submitted = ref('')
</script>

<template>
  <Form
    class="demo-form field-group-form"
    @form-submit="(values) => (submitted = String(values.region))"
  >
    <Field.Root name="region" class="field">
      <Fieldset.Root class="field-fieldset">
        <Fieldset.Legend class="field-label">Primary region</Fieldset.Legend>
        <RadioGroup required class="field-radio-group">
          <Field.Item
            v-for="region in regions"
            :key="region.value"
            :disabled="region.disabled"
            class="field-item"
          >
            <Radio.Root :value="region.value" class="field-radio">
              <Radio.Indicator class="field-radio-indicator" />
            </Radio.Root>
            <div class="field-item-text">
              <Field.Label class="field-item-label">{{ region.label }}</Field.Label>
              <Field.Description class="field-description">
                {{ region.description }}
              </Field.Description>
            </div>
          </Field.Item>
        </RadioGroup>
      </Fieldset.Root>
      <Field.Error match="valueMissing" class="field-error"
        >Pick a region to deploy to.</Field.Error
      >
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Create project</button>
    <p v-if="submitted" class="demo-readout">
      Region: <output data-testid="region">{{ submitted }}</output>
    </p>
  </Form>
</template>
