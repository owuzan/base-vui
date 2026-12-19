```ts import
import { Field, Form } from 'base-vui-core'
```

```vue anatomy
<template>
  <Form>
    <Field.Root>
      <Field.Label />
      <Field.Control />
      <Field.Error />
    </Field.Root>
  </Form>
</template>
```

```css styling
.input[data-invalid] {
  box-shadow: 0 0 0 1px var(--color-kumo-danger);
}

.field-label[data-invalid],
.field-error {
  color: var(--text-color-kumo-danger);
}

.field-error[data-starting-style],
.field-error[data-ending-style] {
  opacity: 0;
}
```

```vue errors
<script setup lang="ts">
import { Field, Form, type FormErrors } from 'base-vui-core'
import { ref } from 'vue'

const errors = ref<FormErrors>({})

async function submit(values: { email: string }) {
  const response = await fetch('/api/subscribe', {
    method: 'POST',
    body: JSON.stringify(values),
  })
  errors.value = response.ok ? {} : await response.json()
}
</script>

<template>
  <Form :errors :on-form-submit="submit">
    <Field.Root name="email">
      <Field.Control type="email" required />
      <Field.Error />
    </Field.Root>
  </Form>
</template>
```
