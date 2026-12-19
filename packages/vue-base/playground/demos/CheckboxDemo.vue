<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox, Field, Form } from 'base-vui-core'

const checked = ref(false)
const submitted = ref<Record<string, unknown>>()
</script>

<template>
  <section class="demo-section">
    <h3>Basic, controlled, indeterminate, disabled, readOnly</h3>
    <div class="demo-row">
      <label class="item"
        ><Checkbox.Root class="box" default-checked
          ><Checkbox.Indicator class="indicator">✓</Checkbox.Indicator></Checkbox.Root
        >Uncontrolled</label
      >
      <label class="item"
        ><Checkbox.Root v-model:checked="checked" class="box"
          ><Checkbox.Indicator class="indicator">✓</Checkbox.Indicator></Checkbox.Root
        >v-model: {{ checked }}</label
      >
      <label class="item"
        ><Checkbox.Root indeterminate class="box"
          ><Checkbox.Indicator class="indicator">–</Checkbox.Indicator></Checkbox.Root
        >Indeterminate</label
      >
      <label class="item"><Checkbox.Root disabled class="box" /> Disabled</label>
      <label class="item"
        ><Checkbox.Root read-only default-checked class="box"
          ><Checkbox.Indicator class="indicator">✓</Checkbox.Indicator></Checkbox.Root
        >Read only</label
      >
    </div>
  </section>
  <section class="demo-section">
    <h3>Field + Form (required; Enter on the checkbox submits the form)</h3>
    <Form class="demo-row" @form-submit="(values) => (submitted = values)">
      <Field.Root name="terms" class="item">
        <Checkbox.Root required class="box"
          ><Checkbox.Indicator class="indicator">✓</Checkbox.Indicator></Checkbox.Root
        >
        <Field.Label>Accept the terms</Field.Label>
        <Field.Error class="error" />
      </Field.Root>
      <button type="submit">Submit</button>
      <span>{{ submitted }}</span>
    </Form>
  </section>
  <section class="demo-section">
    <h3>
      nativeButton (renders a button; Field.Label points at it) and indicator transitionStatus
    </h3>
    <Field.Root class="item">
      <Checkbox.Root native-button as="button" type="button" class="box"
        ><Checkbox.Indicator v-slot="{ transitionStatus }" keep-mounted class="indicator">{{
          transitionStatus === 'ending' ? '·' : '✓'
        }}</Checkbox.Indicator></Checkbox.Root
      >
      <Field.Label>Native button checkbox</Field.Label>
    </Field.Root>
  </section>
</template>

<style scoped>
.item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1px solid #a3a3a3;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
.box[data-checked],
.box[data-indeterminate] {
  border-color: #4f46e5;
  background: #4f46e5;
  color: #fff;
}
.box:focus-visible {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.box[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}
.box[data-invalid] {
  border-color: #dc2626;
}
.indicator {
  font-size: 12px;
  line-height: 1;
  transition: opacity 150ms;
}
.indicator[data-starting-style],
.indicator[data-ending-style] {
  opacity: 0;
}
.error {
  color: #dc2626;
  font-size: 12px;
}
</style>
