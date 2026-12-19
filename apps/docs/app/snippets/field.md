```ts import
import { Field } from 'base-vui-core'
```

```vue anatomy
<template>
  <Field.Root>
    <Field.Label />
    <Field.Control />
    <Field.Description />
    <Field.Item />
    <Field.Error />
    <Field.Validity v-slot="state" />
  </Field.Root>
</template>
```

```css styling
.input[data-invalid] {
  box-shadow: 0 0 0 1px var(--color-kumo-danger);
}

.field-label[data-disabled] {
  opacity: 0.5;
}

.field-error[data-starting-style],
.field-error[data-ending-style] {
  opacity: 0;
}
```

```vue other-controls
<template>
  <Field.Root name="plan">
    <Field.Label :native-label="false" as="div">Plan</Field.Label>
    <Select.Root :items="plans" required>...</Select.Root>
    <Field.Error />
  </Field.Root>
</template>
```

```vue actions
<script setup lang="ts">
import { Field, type FieldRootActions } from 'base-vui-core'
import { useTemplateRef } from 'vue'

const field = useTemplateRef<FieldRootActions>('field')
</script>

<template>
  <Field.Root ref="field" :validate="checkDomain">...</Field.Root>
  <button type="button" @click="field?.validate()">Check now</button>
</template>
```
