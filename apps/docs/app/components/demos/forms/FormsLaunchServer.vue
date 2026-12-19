<script setup lang="ts">
import {
  Field,
  Fieldset,
  Form,
  Radio,
  RadioGroup,
  Select,
  Switch,
  type FormErrors,
} from 'base-vui-core'
import { PhCaretUpDown, PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

type ServerValues = { name: string; region: string; size: string; backups: boolean }

const regions = { fra: 'Frankfurt', iad: 'Washington, D.C.', sin: 'Singapore' }
const sizes = [
  { value: 'small', label: 'Small', description: '1 vCPU, 2 GB memory' },
  { value: 'medium', label: 'Medium', description: '2 vCPU, 4 GB memory' },
  { value: 'large', label: 'Large', description: '4 vCPU, 8 GB memory' },
]
const reserved = ['admin', 'root', 'localhost']
const existing = ['production', 'staging']

const errors = ref<FormErrors>({})
const launching = ref(false)
const launched = ref('')

function validateName(value: unknown) {
  const name = String(value ?? '')
  if (!name) return 'Name the server.'
  if (name.length < 3) return 'Use at least 3 characters.'
  if (!/^[a-z0-9-]+$/.test(name)) return 'Use lowercase letters, digits and hyphens only.'
  if (reserved.includes(name)) return `"${name}" is a reserved name.`
  return null
}

async function launch(values: ServerValues) {
  if (launching.value) return
  launching.value = true
  launched.value = ''
  await new Promise((resolve) => setTimeout(resolve, 500))
  launching.value = false
  if (existing.includes(values.name)) {
    errors.value = { name: `A server named "${values.name}" already exists.` }
    return
  }
  errors.value = {}
  const backups = values.backups ? 'backups on' : 'backups off'
  launched.value = `${values.name}, ${values.region}, ${values.size}, ${backups}`
}
</script>

<template>
  <Form class="demo-form forms-launch" :errors :on-form-submit="launch">
    <Field.Root name="name" :validate="validateName" class="field">
      <Field.Label class="field-label">Server name</Field.Label>
      <Field.Control placeholder="web-1" autocomplete="off" class="input" />
      <Field.Description class="field-description">
        Lowercase letters, digits and hyphens.
      </Field.Description>
      <Field.Error class="field-error" />
    </Field.Root>

    <Field.Root name="region" class="field">
      <Field.Label :native-label="false" as="div" class="field-label">Region</Field.Label>
      <Select.Root :items="regions" required>
        <Select.Trigger class="select-trigger">
          <Select.Value class="select-value" placeholder="Select a region" />
          <Select.Icon class="select-icon"><PhCaretUpDown :size="16" /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner class="positioner">
            <Select.Popup class="popup select-popup">
              <Select.List class="select-list">
                <Select.Item
                  v-for="(label, value) in regions"
                  :key="value"
                  :value
                  class="popup-item"
                >
                  <Select.ItemText>{{ label }}</Select.ItemText>
                  <Select.ItemIndicator class="popup-item-indicator">
                    <PhCheck :size="16" />
                  </Select.ItemIndicator>
                </Select.Item>
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      <Field.Error class="field-error" match="valueMissing">Pick a region.</Field.Error>
    </Field.Root>

    <Field.Root name="size" class="field">
      <Fieldset.Root as-child>
        <RadioGroup default-value="small" class="forms-sizes">
          <Fieldset.Legend class="field-label">Size</Fieldset.Legend>
          <Field.Item v-for="size in sizes" :key="size.value" class="field-item">
            <Radio.Root :value="size.value" class="radio">
              <Radio.Indicator class="radio-indicator" />
            </Radio.Root>
            <div class="field-item-text">
              <Field.Label class="field-item-label">{{ size.label }}</Field.Label>
              <Field.Description class="field-description">
                {{ size.description }}
              </Field.Description>
            </div>
          </Field.Item>
        </RadioGroup>
      </Fieldset.Root>
    </Field.Root>

    <Field.Root name="backups" class="forms-switch-field">
      <div class="forms-switch-text">
        <Field.Label class="field-label">Daily backups</Field.Label>
        <Field.Description class="field-description">Kept for 7 days.</Field.Description>
      </div>
      <Switch.Root default-checked class="switch">
        <Switch.Thumb class="switch-thumb" />
      </Switch.Root>
    </Field.Root>

    <button type="submit" class="button" data-variant="primary" :disabled="launching">
      {{ launching ? 'Launching…' : 'Launch server' }}
    </button>
    <p v-if="launched" class="demo-readout">
      Launched: <output data-testid="forms-launched">{{ launched }}</output>
    </p>
  </Form>
</template>
