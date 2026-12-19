```vue label-input
<template>
  <Field.Root>
    <Field.Label>Server name</Field.Label>
    <Field.Control />
  </Field.Root>

  <Field.Root>
    <Field.Label>Daily backups</Field.Label>
    <Switch.Root />
  </Field.Root>
</template>
```

```vue label-trigger
<template>
  <Field.Root>
    <Field.Label :native-label="false" as="div">Region</Field.Label>
    <Select.Root :items="regions">...</Select.Root>
  </Field.Root>

  <Field.Root>
    <Slider.Root>
      <Field.Label>Memory</Field.Label>
      <Slider.Control>...</Slider.Control>
    </Slider.Root>
  </Field.Root>
</template>
```

```vue label-standalone
<template>
  <Select.Root :items="regions">
    <Select.Label>Region</Select.Label>
    <Select.Trigger>...</Select.Trigger>
  </Select.Root>

  <Slider.Root :default-value="[20, 80]">
    <Slider.Control>
      <Slider.Track>
        <Slider.Thumb :index="0" aria-label="Minimum price" />
        <Slider.Thumb :index="1" aria-label="Maximum price" />
      </Slider.Track>
    </Slider.Control>
  </Slider.Root>

  <Switch.Root aria-label="Dark mode" />
</template>
```

```vue fieldset
<template>
  <Field.Root name="size">
    <Fieldset.Root as-child>
      <RadioGroup default-value="small">
        <Fieldset.Legend>Size</Fieldset.Legend>
        <Field.Item v-for="size in sizes" :key="size.value">
          <Radio.Root :value="size.value" />
          <Field.Label>{{ size.label }}</Field.Label>
          <Field.Description>{{ size.description }}</Field.Description>
        </Field.Item>
      </RadioGroup>
    </Fieldset.Root>
  </Field.Root>
</template>
```

```vue field
<template>
  <Form>
    <Field.Root name="email">
      <Field.Label>Work email</Field.Label>
      <Field.Control type="email" required />
      <Field.Description>We send the invoice here.</Field.Description>
      <Field.Error />
    </Field.Root>
  </Form>
</template>
```

```vue form-submit
<script setup lang="ts">
import { Field, Form } from 'base-vui-core'

type Values = { name: string; region: string; backups: boolean }

async function launch(values: Values) {
  await fetch('/api/servers', { method: 'POST', body: JSON.stringify(values) })
}
</script>

<template>
  <Form @form-submit="launch">...</Form>
</template>
```

```vue native-submit
<script setup lang="ts">
async function submit(event: Event) {
  event.preventDefault()
  const data = new FormData(event.currentTarget as HTMLFormElement)
  await fetch('/api/signup', { method: 'POST', body: data })
}
</script>

<template>
  <Form @submit="submit">...</Form>
</template>
```

```vue constraints
<template>
  <Field.Root name="vat">
    <Field.Label>VAT number</Field.Label>
    <Field.Control required minlength="8" pattern="[A-Z]{2}[0-9A-Z]{6,12}" />
    <Field.Error match="valueMissing">Enter a VAT number.</Field.Error>
    <Field.Error match="patternMismatch">This does not look like a VAT number.</Field.Error>
    <Field.Error match="tooShort">VAT numbers have at least 8 characters.</Field.Error>
  </Field.Root>

  <Field.Root name="region">
    <Field.Label :native-label="false" as="div">Region</Field.Label>
    <Select.Root :items="regions" required>...</Select.Root>
    <Field.Error match="valueMissing">Pick a region.</Field.Error>
  </Field.Root>
</template>
```

```vue validate
<script setup lang="ts">
function validateName(value: unknown) {
  const name = String(value ?? '')
  if (!name) return 'Name the server.'
  if (['admin', 'root'].includes(name)) return `"${name}" is a reserved name.`
  return null
}

async function checkUsername(value: unknown) {
  const response = await fetch(`/api/usernames/${value}`)
  const { available } = await response.json()
  return available ? null : 'This username is taken.'
}
</script>

<template>
  <Field.Root name="name" :validate="validateName">...</Field.Root>

  <Field.Root
    name="username"
    :validate="checkUsername"
    validation-mode="onChange"
    :validation-debounce-time="300"
  >
    ...
  </Field.Root>
</template>
```

```vue server-errors
<script setup lang="ts">
import { Form, type FormErrors } from 'base-vui-core'
import { ref } from 'vue'

const errors = ref<FormErrors>({})

async function launch(values: { name: string }) {
  const response = await fetch('/api/servers', {
    method: 'POST',
    body: JSON.stringify(values),
  })
  // For example { name: 'A server named "production" already exists.' }
  errors.value = response.ok ? {} : await response.json()
}
</script>

<template>
  <Form :errors @form-submit="launch">
    <Field.Root name="name">
      ...
      <Field.Error />
    </Field.Root>
  </Form>
</template>
```

```css error-styles
.input[data-invalid] {
  box-shadow: 0 0 0 1px var(--color-danger);
}

/* A value the user changed and that passed validation. */
.input[data-dirty][data-valid] {
  box-shadow: 0 0 0 1px var(--color-success);
}

.field-label[data-invalid] {
  color: var(--color-danger);
}

.field-error[data-starting-style],
.field-error[data-ending-style] {
  opacity: 0;
  transform: translateY(-4px);
}
```

```vue form-library
<template>
  <Field.Root name="email" :invalid="!!errors.email" :touched="touched.email" :dirty="dirty.email">
    <Field.Label>Email</Field.Label>
    <Field.Control v-model="email" @blur="touched.email = true" />
    <Field.Error>{{ errors.email }}</Field.Error>
  </Field.Root>
</template>
```
