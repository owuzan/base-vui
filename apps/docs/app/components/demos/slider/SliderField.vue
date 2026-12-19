<script setup lang="ts">
import { Field, Form, Slider } from 'base-vui-core'
import { ref } from 'vue'

const submitted = ref('')
const usd = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const

function validate(value: unknown) {
  return (value as number) < 50 ? 'The budget must be at least $50.' : null
}
</script>

<template>
  <Form class="demo-form" @form-submit="(values) => (submitted = String(values.budget))">
    <Field.Root name="budget" :validate="validate" class="field">
      <Slider.Root
        :default-value="20"
        :max="500"
        :step="10"
        :format="usd"
        locale="en-US"
        class="slider"
      >
        <Field.Label class="slider-label">Monthly budget</Field.Label>
        <Slider.Value class="slider-value" />
        <Slider.Control class="slider-control">
          <Slider.Track class="slider-track">
            <Slider.Indicator class="slider-indicator" />
            <Slider.Thumb class="slider-thumb" />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      <Field.Description class="field-description">
        We pause your workloads when you reach it.
      </Field.Description>
      <Field.Error class="field-error" />
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Save budget</button>
    <p v-if="submitted" class="demo-readout">
      Saved: <output data-testid="budget">${{ submitted }}</output>
    </p>
  </Form>
</template>
