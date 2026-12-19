<script setup lang="ts">
import { Autocomplete, Field, Form } from 'base-vui-core'
import { ref } from 'vue'

const cities = ['Amsterdam', 'Barcelona', 'Berlin', 'Lisbon', 'London', 'Paris', 'Prague', 'Vienna']
const submitted = ref('')
</script>

<template>
  <Form class="demo-form" @form-submit="(values) => (submitted = String(values.city))">
    <Field.Root name="city" class="field">
      <Field.Label class="field-label">Office</Field.Label>
      <Autocomplete.Root :items="cities" required>
        <Autocomplete.Input class="input" placeholder="Start typing a city" />
        <Autocomplete.Portal>
          <Autocomplete.Positioner class="positioner" :side-offset="6">
            <Autocomplete.Popup class="popup autocomplete-popup">
              <Autocomplete.List v-slot="{ item }" class="autocomplete-list">
                <Autocomplete.Item :value="item" class="popup-item">{{ item }}</Autocomplete.Item>
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
      <Field.Description class="field-description">
        Pick a suggestion or type any city.
      </Field.Description>
      <Field.Error class="field-error" match="valueMissing"
        >Enter the city you work from.</Field.Error
      >
    </Field.Root>
    <button type="submit" class="button" data-variant="primary">Save</button>
    <p v-if="submitted" class="demo-readout">
      Submitted: <output>{{ submitted }}</output>
    </p>
  </Form>
</template>
