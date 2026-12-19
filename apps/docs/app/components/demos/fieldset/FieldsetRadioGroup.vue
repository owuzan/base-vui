<script setup lang="ts">
import { Field, Fieldset, Form, Radio, RadioGroup } from 'base-vui'
import { ref } from 'vue'

const storageTypes = [
  { value: 'ssd', label: 'SSD', description: 'Balanced price and speed for most apps.' },
  { value: 'nvme', label: 'NVMe', description: 'Lowest latency, for databases and queues.' },
  { value: 'hdd', label: 'HDD', description: 'Cheapest per gigabyte, for backups and logs.' },
]
const submitted = ref('')
</script>

<template>
  <Form
    class="demo-form fieldset-form"
    @form-submit="(values) => (submitted = String(values.storage))"
  >
    <Field.Root name="storage" class="field">
      <Fieldset.Root as-child>
        <RadioGroup default-value="ssd" class="fieldset-root fieldset-options">
          <Fieldset.Legend class="fieldset-legend">Storage type</Fieldset.Legend>
          <Field.Item v-for="type in storageTypes" :key="type.value" class="fieldset-option">
            <Radio.Root :value="type.value" class="fieldset-radio">
              <Radio.Indicator class="fieldset-radio-indicator" />
            </Radio.Root>
            <div class="fieldset-option-text">
              <Field.Label class="fieldset-option-label">{{ type.label }}</Field.Label>
              <Field.Description class="field-description">
                {{ type.description }}
              </Field.Description>
            </div>
          </Field.Item>
        </RadioGroup>
      </Fieldset.Root>
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Create volume</button>
    <p v-if="submitted" class="demo-readout">
      Storage: <output data-testid="storage">{{ submitted }}</output>
    </p>
  </Form>
</template>
