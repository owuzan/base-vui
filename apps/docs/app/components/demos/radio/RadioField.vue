<script setup lang="ts">
import { Field, Fieldset, Form, Radio, RadioGroup } from 'base-vui-core'
import { ref } from 'vue'

const methods = [
  { value: 'card', label: 'Credit card', description: 'Charged when the order ships.' },
  { value: 'invoice', label: 'Invoice', description: 'Net 30, for verified businesses.' },
]
const submitted = ref('')
</script>

<template>
  <Form class="demo-form" @form-submit="(values) => (submitted = String(values.payment))">
    <Field.Root name="payment" class="field">
      <Fieldset.Root class="radio-fieldset">
        <Fieldset.Legend class="field-label">Payment method</Fieldset.Legend>
        <RadioGroup required class="radio-cards">
          <Field.Item v-for="method in methods" :key="method.value" class="radio-card">
            <Radio.Root :value="method.value" class="radio">
              <Radio.Indicator class="radio-indicator" />
            </Radio.Root>
            <span class="radio-card-text">
              <Field.Label class="radio-card-title">{{ method.label }}</Field.Label>
              <Field.Description class="radio-card-description">
                {{ method.description }}
              </Field.Description>
            </span>
          </Field.Item>
        </RadioGroup>
      </Fieldset.Root>
      <Field.Error match="valueMissing" class="field-error"
        >Choose how you want to pay.</Field.Error
      >
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Place order</button>
    <p v-if="submitted" class="demo-readout">
      Submitted: <output data-testid="payment">{{ submitted }}</output>
    </p>
  </Form>
</template>
