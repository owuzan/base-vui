<script setup lang="ts">
import { ref } from 'vue'
import { Dialog, Field, Form, Select } from 'base-vui-core'

const fonts = [
  { label: 'Select font', value: null },
  { label: 'Sans-serif', value: 'sans' },
  { label: 'Serif', value: 'serif' },
  { label: 'Monospace', value: 'mono' },
  { label: 'Cursive', value: 'cursive' },
]
const font = ref<string | null>('serif')

const countries = [
  'Argentina',
  'Australia',
  'Brazil',
  'Canada',
  'Denmark',
  'Egypt',
  'Finland',
  'France',
  'Germany',
  'India',
  'Italy',
  'Japan',
  'Kenya',
  'Mexico',
  'Norway',
  'Peru',
  'Spain',
  'Sweden',
  'Turkey',
  'Uruguay',
]
const country = ref<string | null>('Norway')

const toppings = ref<string[]>(['cheese'])
const submitted = ref('')

const countryQuery = ref('')
const filteredCountry = ref<string | null>(null)
const highlighted = ref<string>('none')
const { startsWith } = Select.useFilter()
const useStartsWith = ref(false)
const lastFilterReason = ref('')
</script>

<template>
  <section class="demo-section">
    <h3>Aligned with trigger (default)</h3>
    <Select.Root v-model="font" :items="fonts">
      <Select.Trigger class="trigger" aria-label="Font">
        <Select.Value />
        <Select.Icon class="icon">▾</Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner class="positioner">
          <Select.Popup class="popup">
            <Select.ScrollUpArrow class="scroll-arrow scroll-arrow-up">▴</Select.ScrollUpArrow>
            <Select.List class="list">
              <Select.Item v-for="f in fonts" :key="String(f.value)" class="item" :value="f.value">
                <Select.ItemIndicator class="indicator">✓</Select.ItemIndicator>
                <Select.ItemText>{{ f.label }}</Select.ItemText>
              </Select.Item>
            </Select.List>
            <Select.ScrollDownArrow class="scroll-arrow scroll-arrow-down"
              >▾</Select.ScrollDownArrow
            >
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
    <p class="hint">Value: {{ font ?? 'null' }}</p>
  </section>

  <section class="demo-section">
    <h3>Long list, groups and separators</h3>
    <Select.Root v-model="country">
      <Select.Trigger class="trigger" aria-label="Country">
        <Select.Value placeholder="Pick a country" />
        <Select.Icon class="icon">▾</Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner class="positioner">
          <Select.Popup class="popup">
            <Select.ScrollUpArrow class="scroll-arrow scroll-arrow-up">▴</Select.ScrollUpArrow>
            <Select.List class="list">
              <Select.Group>
                <Select.GroupLabel class="group-label">A–J</Select.GroupLabel>
                <Select.Item
                  v-for="c in countries.slice(0, 12)"
                  :key="c"
                  class="item"
                  :value="c"
                  :disabled="c === 'Egypt'"
                >
                  <Select.ItemIndicator class="indicator">✓</Select.ItemIndicator>
                  <Select.ItemText>{{ c }}</Select.ItemText>
                </Select.Item>
              </Select.Group>
              <Select.Separator class="separator" />
              <Select.Group>
                <Select.GroupLabel class="group-label">K–Z</Select.GroupLabel>
                <Select.Item v-for="c in countries.slice(12)" :key="c" class="item" :value="c">
                  <Select.ItemIndicator class="indicator">✓</Select.ItemIndicator>
                  <Select.ItemText>{{ c }}</Select.ItemText>
                </Select.Item>
              </Select.Group>
            </Select.List>
            <Select.ScrollDownArrow class="scroll-arrow scroll-arrow-down"
              >▾</Select.ScrollDownArrow
            >
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  </section>

  <section class="demo-section">
    <h3>Filterable (FilterProvider, Input, Clear, Empty)</h3>
    <label class="hint">
      <input v-model="useStartsWith" type="checkbox" /> Match the start only (Select.useFilter)
    </label>
    <Select.FilterProvider
      v-model="countryQuery"
      auto-highlight
      :filter="useStartsWith ? (text: string, q: string) => startsWith(text, q) : undefined"
      @value-change="
        (_: string, details: { reason: string }) => (lastFilterReason = details.reason)
      "
    >
      <Select.Root
        v-model="filteredCountry"
        @item-highlighted="(value: unknown) => (highlighted = String(value ?? 'none'))"
      >
        <Select.Label class="hint">Country</Select.Label>
        <Select.Trigger class="trigger">
          <Select.Value placeholder="Search a country" />
          <Select.Icon class="icon">▾</Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner class="positioner" :side-offset="4">
            <Select.Popup class="popup">
              <div class="search">
                <Select.Input class="search-input" aria-label="Filter countries" />
                <Select.Clear class="search-clear">×</Select.Clear>
              </div>
              <Select.Empty class="empty">No countries found.</Select.Empty>
              <Select.List class="list">
                <Select.Item v-for="c in countries" :key="c" class="item" :value="c">
                  <Select.ItemIndicator class="indicator">✓</Select.ItemIndicator>
                  <Select.ItemText>{{ c }}</Select.ItemText>
                </Select.Item>
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </Select.FilterProvider>
    <p class="hint">
      Query: "{{ countryQuery }}" ({{ lastFilterReason || 'no change yet' }}) · Highlighted:
      {{ highlighted }} · Value: {{ filteredCountry ?? 'null' }}
    </p>
  </section>

  <section class="demo-section">
    <h3>Anchored below the trigger, multiple, with arrow</h3>
    <Select.Root v-model="toppings" multiple>
      <Select.Trigger class="trigger" aria-label="Toppings">
        <Select.Value placeholder="No toppings" />
        <Select.Icon class="icon">▾</Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner class="positioner" :align-item-with-trigger="false" :side-offset="8">
          <Select.Popup class="popup">
            <Select.Arrow class="arrow" />
            <Select.Item
              v-for="t in ['cheese', 'olives', 'mushrooms', 'peppers']"
              :key="t"
              class="item"
              :value="t"
            >
              <Select.ItemIndicator class="indicator">✓</Select.ItemIndicator>
              <Select.ItemText>{{ t }}</Select.ItemText>
            </Select.Item>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  </section>

  <section class="demo-section">
    <h3>Form and Field</h3>
    <Form
      id="select-demo-form"
      class="form"
      @form-submit="(values) => (submitted = JSON.stringify(values))"
    >
      <Field.Root name="font" class="field">
        <Field.Label :native-label="false" as="div">Font (required)</Field.Label>
        <Select.Root :items="fonts" required auto-complete="off" form="select-demo-form">
          <Select.Trigger class="trigger">
            <Select.Value />
            <Select.Icon class="icon">▾</Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner class="positioner">
              <Select.Popup class="popup">
                <Select.Item
                  v-for="f in fonts"
                  :key="String(f.value)"
                  class="item"
                  :value="f.value"
                >
                  <Select.ItemIndicator class="indicator">✓</Select.ItemIndicator>
                  <Select.ItemText>{{ f.label }}</Select.ItemText>
                </Select.Item>
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
        <Field.Error class="error">Please choose a font.</Field.Error>
      </Field.Root>
      <button class="btn" type="submit">Submit</button>
    </Form>
    <p class="hint">Submitted: {{ submitted || 'nothing yet' }}</p>
  </section>

  <section class="demo-section">
    <h3>Inside a dialog</h3>
    <Dialog.Root>
      <Dialog.Trigger class="btn">Open dialog</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop class="dialog-backdrop" />
        <Dialog.Popup class="dialog">
          <Dialog.Title>Preferences</Dialog.Title>
          <Select.Root :items="fonts" default-value="mono">
            <Select.Trigger class="trigger" aria-label="Font">
              <Select.Value />
              <Select.Icon class="icon">▾</Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner class="positioner">
                <Select.Popup class="popup">
                  <Select.Item
                    v-for="f in fonts"
                    :key="String(f.value)"
                    class="item"
                    :value="f.value"
                  >
                    <Select.ItemIndicator class="indicator">✓</Select.ItemIndicator>
                    <Select.ItemText>{{ f.label }}</Select.ItemText>
                  </Select.Item>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
          <p class="hint">Escape closes the select first, then the dialog.</p>
          <Dialog.Close class="btn">Close</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </section>
</template>

<style scoped>
.trigger,
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 160px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: default;
}
.btn {
  min-width: 0;
}
.trigger[data-popup-open] {
  background: #f4f4f5;
}
.trigger[data-placeholder] {
  color: #888;
}
.trigger[data-invalid] {
  border-color: #dc2626;
}
.trigger[data-disabled] {
  opacity: 0.5;
}
.icon {
  font-size: 12px;
}
.positioner {
  z-index: 10;
  outline: 0;
}
.popup {
  position: relative;
  box-sizing: border-box;
  min-width: var(--anchor-width);
  padding: 4px 0;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
  outline: 0;
  transform-origin: var(--transform-origin);
  transition:
    opacity 120ms,
    transform 120ms;
}
.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}
.popup[data-side='none'] {
  transition: none;
}
.list {
  max-height: var(--available-height);
  overflow-y: auto;
}
.item {
  display: grid;
  grid-template-columns: 20px 1fr;
  align-items: center;
  padding: 4px 12px 4px 8px;
  outline: 0;
  cursor: default;
  user-select: none;
}
.item > :last-child {
  grid-column: 2;
}
.item[hidden] {
  display: none;
}
.search {
  display: flex;
  gap: 4px;
  padding: 4px 8px;
}
.search-input {
  flex: 1;
  height: 28px;
  padding: 0 8px;
  border: 1px solid #d4d4d4;
  border-radius: 4px;
  font: inherit;
}
.search-input[data-highlighted] {
  outline: 2px solid #2563eb;
}
.search-clear {
  border: 0;
  background: none;
  font: inherit;
}
.empty {
  padding: 4px 12px;
  color: #888;
}
.item[data-highlighted] {
  background: #1a1a1a;
  color: #fff;
}
.item[data-disabled] {
  opacity: 0.4;
}
.indicator {
  grid-column: 1;
}
.group-label {
  padding: 4px 12px 4px 28px;
  font-size: 12px;
  color: #888;
}
.separator {
  height: 1px;
  margin: 4px 0;
  background: #e5e5e5;
}
.scroll-arrow {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 1;
  display: flex;
  justify-content: center;
  height: 16px;
  background: #fff;
  font-size: 10px;
}
.scroll-arrow-up {
  top: 0;
  border-radius: 6px 6px 0 0;
}
.scroll-arrow-down {
  bottom: 0;
  border-radius: 0 0 6px 6px;
}
.arrow {
  width: 10px;
  height: 10px;
  background: #fff;
  transform: rotate(45deg);
}
.arrow[data-side='bottom'] {
  top: -5px;
}
.arrow[data-side='top'] {
  bottom: -5px;
}
.form {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}
.field {
  display: grid;
  gap: 4px;
}
.error {
  color: #dc2626;
  font-size: 13px;
}
.hint {
  color: #666;
  font-size: 13px;
}
.dialog-backdrop {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 0.3);
}
.dialog {
  position: fixed;
  top: 50%;
  left: 50%;
  display: grid;
  gap: 12px;
  width: 320px;
  padding: 20px;
  border-radius: 10px;
  background: #fff;
  transform: translate(-50%, -50%);
}
</style>
