<script setup lang="ts">
import { definePageMeta } from '#imports'
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Field,
  Fieldset,
  Form,
  Input,
  NumberField,
  OTPField,
  PasswordField,
  Radio,
  RadioGroup,
  Slider,
  Switch,
  Toggle,
  ToggleGroup,
} from '@owuzan/vue-base'
import { ref } from 'vue'

definePageMeta({ layout: 'harness' })

const presses = ref(0)
const checked = ref(true)
const fruits = ref<string[]>(['apple'])
const plan = ref('pro')
const wifi = ref(false)
const volume = ref(40)
const amount = ref<number | null>(5)
const code = ref('')
const pinned = ref(false)
const align = ref<string[]>(['left'])
const submitted = ref('')
</script>

<template>
  <div>
    <h1>Forms</h1>

    <section>
      <h2>Button</h2>
      <Button data-testid="button" @click="presses++">Pressed {{ presses }}</Button>
    </section>

    <section>
      <h2>Input</h2>
      <Input aria-label="Name" placeholder="Name" />
    </section>

    <section>
      <h2>Checkbox</h2>
      <label>
        <Checkbox.Root v-model:checked="checked" data-testid="checkbox">
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Root>
        Accept
      </label>
      <span data-testid="checkbox-state">{{ checked }}</span>
    </section>

    <section>
      <h2>Checkbox group</h2>
      <CheckboxGroup v-model="fruits" aria-label="Fruits">
        <label v-for="fruit in ['apple', 'pear']" :key="fruit">
          <Checkbox.Root :value="fruit"><Checkbox.Indicator>✓</Checkbox.Indicator></Checkbox.Root>
          {{ fruit }}
        </label>
      </CheckboxGroup>
    </section>

    <section>
      <h2>Radio group</h2>
      <RadioGroup v-model="plan" aria-label="Plan">
        <label v-for="option in ['free', 'pro']" :key="option">
          <Radio.Root :value="option"><Radio.Indicator /></Radio.Root>
          {{ option }}
        </label>
      </RadioGroup>
      <span data-testid="radio-state">{{ plan }}</span>
    </section>

    <section>
      <h2>Switch</h2>
      <Switch.Root v-model:checked="wifi" aria-label="Wi-Fi"><Switch.Thumb /></Switch.Root>
      <span data-testid="switch-state">{{ wifi }}</span>
    </section>

    <section>
      <h2>Slider</h2>
      <Slider.Root v-model="volume">
        <Slider.Label>Volume</Slider.Label>
        <Slider.Value />
        <Slider.Control>
          <Slider.Track><Slider.Indicator /><Slider.Thumb /></Slider.Track>
        </Slider.Control>
      </Slider.Root>
    </section>

    <section>
      <h2>Number field</h2>
      <NumberField.Root v-model="amount">
        <NumberField.Group>
          <NumberField.Decrement>−</NumberField.Decrement>
          <NumberField.Input aria-label="Amount" />
          <NumberField.Increment>+</NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
    </section>

    <section>
      <h2>OTP field</h2>
      <OTPField.Root v-model="code" :length="4" aria-label="Code">
        <OTPField.Input v-for="i in 4" :key="i" :aria-label="`Character ${i} of 4`" />
      </OTPField.Root>
    </section>

    <section>
      <h2>Password field</h2>
      <PasswordField.Root>
        <PasswordField.Group>
          <PasswordField.Input aria-label="Password" />
          <PasswordField.Toggle aria-label="Show password">
            <PasswordField.ToggleIndicator match="off">show</PasswordField.ToggleIndicator>
            <PasswordField.ToggleIndicator match="on">hide</PasswordField.ToggleIndicator>
          </PasswordField.Toggle>
        </PasswordField.Group>
      </PasswordField.Root>
    </section>

    <section>
      <h2>Toggle and toggle group</h2>
      <Toggle v-model:pressed="pinned" aria-label="Pin">Pin</Toggle>
      <ToggleGroup v-model="align" aria-label="Alignment">
        <Toggle value="left">Left</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>
    </section>

    <section>
      <h2>Form, Fieldset and Field</h2>
      <Form
        @form-submit="(values: Record<string, unknown>) => (submitted = JSON.stringify(values))"
      >
        <Fieldset.Root>
          <Fieldset.Legend>Account</Fieldset.Legend>
          <Field.Root name="username">
            <Field.Label>Username</Field.Label>
            <Field.Control required />
            <Field.Description>Required</Field.Description>
            <Field.Error match="valueMissing">Please enter a username.</Field.Error>
          </Field.Root>
        </Fieldset.Root>
        <button type="submit">Submit</button>
      </Form>
      <output data-testid="form-state">{{ submitted }}</output>
    </section>
  </div>
</template>
