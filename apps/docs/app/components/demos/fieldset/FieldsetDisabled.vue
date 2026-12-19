<script setup lang="ts">
import { Checkbox, Field, Fieldset, Form } from 'base-vui-core'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const sameAsShipping = ref(true)
const submitted = ref('')

function save(values: Record<string, unknown>) {
  const billing = sameAsShipping.value
    ? 'same as shipping'
    : `${values.billingStreet}, ${values.billingCity}`
  submitted.value = `ships to ${values.shippingStreet}, ${values.shippingCity}; billed to ${billing}`
}
</script>

<template>
  <Form class="demo-form fieldset-form" @form-submit="save">
    <Fieldset.Root class="fieldset-root">
      <Fieldset.Legend class="fieldset-legend">Shipping address</Fieldset.Legend>
      <Field.Root name="shippingStreet" class="field">
        <Field.Label class="field-label">Street</Field.Label>
        <Field.Control required autocomplete="shipping street-address" class="input" />
        <Field.Error class="field-error" match="valueMissing">Enter a street.</Field.Error>
      </Field.Root>
      <Field.Root name="shippingCity" class="field">
        <Field.Label class="field-label">City</Field.Label>
        <Field.Control required autocomplete="shipping address-level2" class="input" />
        <Field.Error class="field-error" match="valueMissing">Enter a city.</Field.Error>
      </Field.Root>
    </Fieldset.Root>

    <label class="checkbox-label">
      <Checkbox.Root v-model:checked="sameAsShipping" class="checkbox">
        <Checkbox.Indicator class="checkbox-indicator">
          <PhCheck :size="12" weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      Bill to the shipping address
    </label>

    <Fieldset.Root :disabled="sameAsShipping" class="fieldset-root">
      <Fieldset.Legend class="fieldset-legend">Billing address</Fieldset.Legend>
      <Field.Root name="billingStreet" class="field">
        <Field.Label class="field-label">Street</Field.Label>
        <Field.Control required autocomplete="billing street-address" class="input" />
        <Field.Error class="field-error" match="valueMissing">Enter a street.</Field.Error>
      </Field.Root>
      <Field.Root name="billingCity" class="field">
        <Field.Label class="field-label">City</Field.Label>
        <Field.Control required autocomplete="billing address-level2" class="input" />
        <Field.Error class="field-error" match="valueMissing">Enter a city.</Field.Error>
      </Field.Root>
    </Fieldset.Root>

    <button type="submit" class="button" data-variant="primary">Save addresses</button>
    <p v-if="submitted" class="demo-readout">
      Saved: <output data-testid="addresses">{{ submitted }}</output>
    </p>
  </Form>
</template>
