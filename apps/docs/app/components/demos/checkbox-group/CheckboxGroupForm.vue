<script setup lang="ts">
import { Checkbox, CheckboxGroup, Field, Fieldset, Form } from 'base-vui'
import { PhCheck } from '@phosphor-icons/vue'
import { ref } from 'vue'

const topics = [
  { value: 'product', label: 'Product updates', description: 'New features, once a month.' },
  { value: 'engineering', label: 'Engineering blog', description: 'Deep dives and postmortems.' },
  { value: 'events', label: 'Events', description: 'Meetups and conference talks.' },
  { value: 'security', label: 'Security advisories', description: 'Only when action is needed.' },
]
const submitted = ref<string[] | null>(null)

function validate(value: unknown) {
  return (value as string[]).length === 0 ? 'Choose at least one topic.' : null
}
</script>

<template>
  <Form
    class="demo-form checkbox-group-form"
    @form-submit="(values) => (submitted = values.topics as string[])"
  >
    <Field.Root name="topics" :validate="validate" class="field">
      <Fieldset.Root class="checkbox-group-fieldset">
        <Fieldset.Legend class="field-label">Newsletter topics</Fieldset.Legend>
        <CheckboxGroup :default-value="['product']" class="checkbox-group">
          <Field.Item v-for="topic in topics" :key="topic.value" class="checkbox-group-item">
            <Checkbox.Root :value="topic.value" class="checkbox-group-checkbox">
              <Checkbox.Indicator class="checkbox-group-indicator">
                <PhCheck :size="12" weight="bold" />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <div class="checkbox-group-item-text">
              <Field.Label class="checkbox-group-item-label">{{ topic.label }}</Field.Label>
              <Field.Description class="field-description">
                {{ topic.description }}
              </Field.Description>
            </div>
          </Field.Item>
        </CheckboxGroup>
      </Fieldset.Root>
      <Field.Error class="field-error" />
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Subscribe</button>
    <p v-if="submitted" class="demo-readout">
      Subscribed to: <output data-testid="topics">{{ submitted.join(', ') }}</output>
    </p>
  </Form>
</template>
