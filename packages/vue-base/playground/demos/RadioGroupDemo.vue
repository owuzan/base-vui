<script setup lang="ts">
import { ref } from 'vue'
import { Field, Fieldset, Form, Radio, RadioGroup } from 'base-vui-core'

const submitted = ref<Record<string, unknown>>()
</script>

<template>
  <section class="demo-section">
    <h3>Field + Fieldset + Form (required, arrow keys select)</h3>
    <Form @form-submit="(values) => (submitted = values)">
      <Field.Root name="plan">
        <Fieldset.Root class="fieldset">
          <Fieldset.Legend class="legend">Plan</Fieldset.Legend>
          <RadioGroup required class="group">
            <Field.Item v-for="plan in ['free', 'pro', 'team']" :key="plan" class="item">
              <Radio.Root :value="plan" class="radio"><Radio.Indicator class="dot" /></Radio.Root>
              <Field.Label>{{ plan }}</Field.Label>
            </Field.Item>
          </RadioGroup>
        </Fieldset.Root>
        <Field.Error class="error" />
      </Field.Root>
      <button type="submit">Submit</button>
      <span>{{ submitted }}</span>
    </Form>
  </section>
  <section class="demo-section">
    <h3>Labelled by a Fieldset legend (no Field.Label)</h3>
    <Fieldset.Root class="fieldset">
      <Fieldset.Legend class="legend">Shipping</Fieldset.Legend>
      <RadioGroup default-value="standard" class="group">
        <label v-for="option in ['standard', 'express']" :key="option" class="item">
          <Radio.Root :value="option" class="radio"><Radio.Indicator class="dot" /></Radio.Root>
          {{ option }}
        </label>
      </RadioGroup>
    </Fieldset.Root>
  </section>
  <section class="demo-section">
    <h3>Read only</h3>
    <RadioGroup read-only default-value="b" aria-label="Read only" class="group">
      <label v-for="option in ['a', 'b']" :key="option" class="item">
        <Radio.Root :value="option" class="radio"><Radio.Indicator class="dot" /></Radio.Root>
        {{ option }}
      </label>
    </RadioGroup>
  </section>
</template>

<style scoped>
.fieldset {
  border: 0;
  padding: 0;
  margin: 0 0 8px;
}
.legend {
  font-weight: 600;
  margin-bottom: 6px;
}
.group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.radio {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1px solid #a3a3a3;
  border-radius: 50%;
  background: #fff;
  cursor: pointer;
}
.radio[data-checked] {
  border-color: #4f46e5;
}
.radio[data-invalid] {
  border-color: #dc2626;
}
.radio[data-readonly] {
  cursor: default;
}
.radio:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4f46e5;
}
.error {
  color: #dc2626;
  font-size: 12px;
}
</style>
