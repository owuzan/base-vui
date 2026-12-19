```ts import
import { Slider } from 'base-vui-core'
```

```vue anatomy
<template>
  <Slider.Root>
    <Slider.Label />
    <Slider.Value />
    <Slider.Control>
      <Slider.Track>
        <Slider.Indicator />
        <Slider.Thumb />
      </Slider.Track>
    </Slider.Control>
  </Slider.Root>
</template>
```

```css styling
.slider-track {
  height: 4px;
  background: var(--color-kumo-interact);
}

.slider-track[data-orientation='vertical'] {
  width: 4px;
  height: 100%;
}

.slider-thumb:has(:focus-visible) {
  box-shadow: 0 0 0 2px var(--color-kumo-brand);
}

.slider-thumb[data-dragging] {
  scale: 1.15;
}
```

```vue labeling
<template>
  <!-- No visible label: name the thumb -->
  <Slider.Root :default-value="50">
    <Slider.Control>
      <Slider.Track>
        <Slider.Thumb aria-label="Opacity" />
      </Slider.Track>
    </Slider.Control>
  </Slider.Root>

  <!-- Range: one name per thumb -->
  <Slider.Root :default-value="[20, 80]">
    <Slider.Control>
      <Slider.Track>
        <Slider.Thumb
          v-for="index in 2"
          :key="index"
          :get-aria-label="(i) => (i === 0 ? 'Start' : 'End')"
        />
      </Slider.Track>
    </Slider.Control>
  </Slider.Root>
</template>
```
