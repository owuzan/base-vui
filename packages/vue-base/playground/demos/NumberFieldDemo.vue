<script setup lang="ts">
import { ref } from 'vue'
import { Field, NumberField } from 'base-vui-core'

const amount = ref<number | null>(100)
const committed = ref<number | null>(100)
const price = ref<number | null>(1234.5)
const eur = { style: 'currency', currency: 'EUR' } as const
const percent = { style: 'percent' } as const
const readOnlyField = ref<{ input: HTMLInputElement | null } | null>(null)
</script>

<template>
  <section class="demo-section">
    <h3>Scrub area, steppers, wheel</h3>
    <NumberField.Root
      v-model="amount"
      :min="0"
      :max="1000"
      allow-wheel-scrub
      class="number-field"
      @value-committed="committed = $event"
    >
      <NumberField.ScrubArea class="scrub">
        <span>Amount</span>
        <NumberField.ScrubAreaCursor class="cursor">↔</NumberField.ScrubAreaCursor>
      </NumberField.ScrubArea>
      <NumberField.Group class="group">
        <NumberField.Decrement class="button">−</NumberField.Decrement>
        <NumberField.Input class="input" aria-label="Amount" />
        <NumberField.Increment class="button">+</NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
    <p>Value: {{ amount }} · committed: {{ committed }}</p>
    <p class="hint">Arrows step by 1, Shift by 10, Alt by 0.1. Home/End jump to min/max.</p>
  </section>

  <section class="demo-section">
    <h3>Label inside the scrub area, read-only, hidden input ref</h3>
    <NumberField.Root
      id="qty-input"
      ref="readOnlyField"
      name="qty"
      :default-value="3"
      :min="0"
      read-only
    >
      <NumberField.ScrubArea class="scrub">
        <label for="qty-input">Quantity (click focuses the input)</label>
      </NumberField.ScrubArea>
      <NumberField.Group class="group">
        <NumberField.Decrement class="button">−</NumberField.Decrement>
        <NumberField.Input class="input" />
        <NumberField.Increment class="button">+</NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
    <p class="hint">
      Read-only steppers stay focusable and are announced with aria-disabled. Hidden input:
      {{ readOnlyField?.input?.outerHTML.slice(0, 40) }}…
    </p>
  </section>

  <section class="demo-section">
    <h3>Currency (de-DE) inside Field</h3>
    <Field.Root name="price" class="field">
      <Field.Label>Price</Field.Label>
      <NumberField.Root v-model="price" locale="de-DE" :format="eur" :step="0.5" required>
        <NumberField.Group class="group">
          <NumberField.Decrement class="button">−</NumberField.Decrement>
          <NumberField.Input class="input" />
          <NumberField.Increment class="button">+</NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
      <Field.Error />
    </Field.Root>
  </section>

  <section class="demo-section">
    <h3>Percent, snap on step, disabled</h3>
    <NumberField.Root
      :default-value="0.25"
      :format="percent"
      :step="0.05"
      :min="0"
      :max="1"
      snap-on-step
    >
      <NumberField.Group class="group">
        <NumberField.Decrement class="button">−</NumberField.Decrement>
        <NumberField.Input class="input" aria-label="Percent" />
        <NumberField.Increment class="button">+</NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
    <NumberField.Root :default-value="5" disabled>
      <NumberField.Group class="group">
        <NumberField.Decrement class="button">−</NumberField.Decrement>
        <NumberField.Input class="input" aria-label="Disabled" />
        <NumberField.Increment class="button">+</NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  </section>
</template>

<style scoped>
.number-field,
.field {
  display: grid;
  gap: 4px;
  width: fit-content;
}
.scrub {
  cursor: ew-resize;
  font-size: 14px;
}
.cursor {
  font-size: 16px;
}
.group {
  display: flex;
  margin-bottom: 8px;
}
.input {
  width: 120px;
  padding: 4px 8px;
  border: 1px solid #d1d5db;
  text-align: center;
}
.input[data-focused] {
  outline: 2px solid #6366f1;
}
.input[data-invalid] {
  border-color: #dc2626;
}
.button {
  width: 32px;
  border: 1px solid #d1d5db;
  background: #f9fafb;
}
.button[data-disabled] {
  opacity: 0.4;
}
.hint {
  color: #6b7280;
  font-size: 12px;
}
</style>
