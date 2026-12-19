```ts import
import { Accordion } from 'base-vui-core'
```

```vue anatomy
<template>
  <Accordion.Root>
    <Accordion.Item>
      <Accordion.Header>
        <Accordion.Trigger />
      </Accordion.Header>
      <Accordion.Panel />
    </Accordion.Item>
  </Accordion.Root>
</template>
```

```css styling
.accordion-trigger[data-panel-open] .accordion-trigger-icon {
  rotate: 180deg;
}

.accordion-panel {
  height: var(--accordion-panel-height);
  overflow: hidden;
  transition: height 200ms ease-out;
}

.accordion-panel[data-starting-style],
.accordion-panel[data-ending-style] {
  height: 0;
}
```

```vue heading
<template>
  <Accordion.Header as="h2">
    <Accordion.Trigger>Shipping</Accordion.Trigger>
  </Accordion.Header>
</template>
```
