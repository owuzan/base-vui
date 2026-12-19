```ts import
import { Toolbar } from 'base-vui-core'
```

```vue anatomy
<template>
  <Toolbar.Root>
    <Toolbar.Button />
    <Toolbar.Link />
    <Toolbar.Separator />
    <Toolbar.Group>
      <Toolbar.Button />
      <Toolbar.Button />
    </Toolbar.Group>
    <Toolbar.Input />
  </Toolbar.Root>
</template>
```

```css styling
.toolbar[data-orientation='vertical'] {
  flex-direction: column;
}

.toolbar-button:focus-visible {
  box-shadow: 0 0 0 2px var(--color-kumo-brand);
}

.toolbar-button[data-disabled] {
  opacity: 0.5;
}

.toolbar-separator[data-orientation='vertical'] {
  width: 1px;
  align-self: stretch;
}
```

```vue composition
<template>
  <Toolbar.Root>
    <Menu.Root>
      <Toolbar.Button as-child>
        <Menu.Trigger>Move to</Menu.Trigger>
      </Toolbar.Button>
    </Menu.Root>

    <Tooltip.Root>
      <Tooltip.Trigger as-child>
        <Toolbar.Button aria-label="Undo">↺</Toolbar.Button>
      </Tooltip.Trigger>
    </Tooltip.Root>

    <NumberField.Root>
      <NumberField.Group>
        <Toolbar.Input as-child>
          <NumberField.Input />
        </Toolbar.Input>
      </NumberField.Group>
    </NumberField.Root>
  </Toolbar.Root>
</template>
```
