<script setup lang="ts">
import { Field, Form, NumberField } from 'base-vui-core'
import { PhMinus, PhPlus } from '@phosphor-icons/vue'
import { ref } from 'vue'

const submitted = ref('')
</script>

<template>
  <Form class="demo-form" @form-submit="(values) => (submitted = String(values.instances))">
    <Field.Root name="instances" class="field">
      <Field.Label class="field-label">Instances</Field.Label>
      <NumberField.Root :min="1" :max="10" allow-out-of-range required class="number-field">
        <NumberField.Group class="number-field-group">
          <NumberField.Decrement class="number-field-button">
            <PhMinus :size="16" />
          </NumberField.Decrement>
          <NumberField.Input class="number-field-input" placeholder="1–10" />
          <NumberField.Increment class="number-field-button">
            <PhPlus :size="16" />
          </NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
      <Field.Description class="field-description">
        Each instance runs in its own container.
      </Field.Description>
      <Field.Error class="field-error" match="valueMissing"
        >Enter how many instances to run.</Field.Error
      >
      <Field.Error class="field-error" match="rangeUnderflow">Run at least 1 instance.</Field.Error>
      <Field.Error class="field-error" match="rangeOverflow"
        >Your plan allows up to 10 instances.</Field.Error
      >
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Deploy</button>
    <p v-if="submitted" class="demo-readout">
      Submitted: <output data-testid="instances">{{ submitted }}</output>
    </p>
  </Form>
</template>
