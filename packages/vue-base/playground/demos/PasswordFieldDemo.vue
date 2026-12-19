<script setup lang="ts">
import { ref } from 'vue'
import { CSPProvider, Field, Form, PasswordField } from 'base-vui-core'

const password = ref('')
const revealed = ref(false)
const submitted = ref('')
const changes = ref<string[]>([])

function onRevealedChange(value: boolean, details: { reason: string }) {
  changes.value = [...changes.value, `${details.reason}:${value}`]
}

function onFormSubmit(values: Record<string, unknown>) {
  submitted.value = String(values.password ?? '')
}
</script>

<template>
  <section class="demo-section">
    <h3>Basic</h3>
    <PasswordField.Root id="basic-password">
      <label for="basic-password" class="label">Password</label>
      <PasswordField.Group class="group">
        <PasswordField.Input v-model="password" class="input" placeholder="Enter your password" />
        <PasswordField.Toggle class="toggle" aria-label="Show password">
          <PasswordField.ToggleIndicator match="off" class="indicator">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path
                d="M5.854 3.733C6.503 3.485 7.219 3.333 8 3.333C12.333 3.333 14.667 8 14.667 8C14.667 8 13.996 9.341 12.707 10.585M11.537 11.537C10.571 12.188 9.388 12.667 8 12.667C3.667 12.667 1.333 8 1.333 8C1.333 8 2.411 5.844 4.463 4.463"
              />
              <path d="M2 2l12 12" />
            </svg>
          </PasswordField.ToggleIndicator>
          <PasswordField.ToggleIndicator match="on" class="indicator">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path
                d="M1.333 8s2.334-4.667 6.667-4.667S14.667 8 14.667 8 12.333 12.667 8 12.667 1.333 8 1.333 8Z"
              />
              <circle cx="8" cy="8" r="2.5" />
            </svg>
          </PasswordField.ToggleIndicator>
        </PasswordField.Toggle>
      </PasswordField.Group>
    </PasswordField.Root>
    <p class="description" data-testid="basic-value">Value: "{{ password }}"</p>
  </section>

  <section class="demo-section">
    <h3>Controlled</h3>
    <PasswordField.Root v-model:revealed="revealed">
      <PasswordField.Group class="group">
        <PasswordField.Input class="input" aria-label="Controlled password" />
        <PasswordField.Toggle class="toggle" aria-label="Show controlled password">
          <PasswordField.ToggleIndicator class="indicator slash">
            {{ revealed ? 'Hide' : 'Show' }}
          </PasswordField.ToggleIndicator>
        </PasswordField.Toggle>
      </PasswordField.Group>
    </PasswordField.Root>
    <button type="button" class="btn" @click="revealed = !revealed">Flip from outside</button>
    <p class="description" data-testid="controlled-state">Revealed: {{ revealed }}</p>
  </section>

  <section class="demo-section">
    <h3>Form</h3>
    <Form class="form" @form-submit="onFormSubmit">
      <Field.Root name="password">
        <Field.Label class="label">Account password</Field.Label>
        <CSPProvider nonce="demo-nonce">
          <PasswordField.Root @revealed-change="onRevealedChange">
            <PasswordField.Group class="group">
              <PasswordField.Input class="input" autocomplete="new-password" required />
              <PasswordField.Toggle class="toggle" aria-label="Show account password">
                <PasswordField.ToggleIndicator match="off" class="indicator"
                  >Show</PasswordField.ToggleIndicator
                >
                <PasswordField.ToggleIndicator match="on" class="indicator"
                  >Hide</PasswordField.ToggleIndicator
                >
              </PasswordField.Toggle>
            </PasswordField.Group>
          </PasswordField.Root>
        </CSPProvider>
        <Field.Error class="error" />
      </Field.Root>
      <div class="actions">
        <button type="submit" class="btn">Submit</button>
        <button type="reset" class="btn">Reset</button>
      </div>
    </Form>
    <p class="description" data-testid="submitted">Submitted: "{{ submitted }}"</p>
    <p class="description" data-testid="changes">Changes: {{ changes.join(', ') }}</p>
  </section>

  <section class="demo-section">
    <h3>Disabled</h3>
    <PasswordField.Root disabled default-revealed>
      <PasswordField.Group class="group">
        <PasswordField.Input class="input" aria-label="Disabled password" default-value="hunter2" />
        <PasswordField.Toggle class="toggle" aria-label="Show disabled password">
          <PasswordField.ToggleIndicator class="indicator">eye</PasswordField.ToggleIndicator>
        </PasswordField.Toggle>
      </PasswordField.Group>
    </PasswordField.Root>
  </section>
</template>

<style scoped>
.label {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
  font-weight: 600;
}
.group {
  display: flex;
  align-items: center;
  max-width: 280px;
  height: 34px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
}
.group:has(.input:focus-visible) {
  outline: 2px solid #6366f1;
  outline-offset: 1px;
}
.group[data-invalid] {
  border-color: #dc2626;
}
.group[data-disabled] {
  opacity: 0.5;
}
.input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 10px;
  border: none;
  background: transparent;
  font: inherit;
}
.input:focus {
  outline: none;
}
.toggle {
  display: grid;
  place-items: center;
  min-width: 34px;
  height: 100%;
  padding: 0 8px;
  border: none;
  background: transparent;
  font: inherit;
  cursor: pointer;
}
.toggle[data-disabled] {
  cursor: not-allowed;
}
.indicator {
  grid-area: 1 / 1;
  transition:
    opacity 150ms,
    transform 150ms;
}
.indicator[data-starting-style],
.indicator[data-ending-style] {
  opacity: 0;
  transform: scale(0.5);
}
.slash[data-revealed] {
  font-weight: 700;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.actions {
  display: flex;
  gap: 8px;
}
.btn {
  height: 34px;
  margin-top: 8px;
  padding: 0 14px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}
.description {
  margin: 4px 0 0;
  font-size: 13px;
  color: #666;
}
.error {
  font-size: 13px;
  color: #dc2626;
}
</style>
